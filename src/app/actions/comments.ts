"use server";

import { revalidatePath } from "next/cache";
import { getViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/types";

function validBody(body: string) {
  const text = body.trim();
  if (!text) return { error: "Write something first." };
  if (text.length > 2000) return { error: "Comments are limited to 2000 characters." };
  return { text };
}

export async function addComment(postId: string, body: string, parentId: string | null): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "Please sign in again." };
  const v = validBody(body);
  if ("error" in v) return { ok: false, error: v.error! };

  const supabase = await createClient();
  const { error } = await supabase.from("comments").insert({ post_id: postId, parent_id: parentId, author_id: viewer.id, body: v.text });
  if (error) {
    // RLS rejects comments from non-members and on locked posts.
    if (error.code === "42501") return { ok: false, error: "Join the club to comment (or the thread is locked)." };
    return { ok: false, error: error.message };
  }
  revalidatePath(`/posts/${postId}`);
  return { ok: true, message: parentId ? "Reply posted" : "Comment posted" };
}

export async function editComment(id: string, postId: string, body: string): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "Please sign in again." };
  const v = validBody(body);
  if ("error" in v) return { ok: false, error: v.error! };
  const supabase = await createClient();
  const { data, error } = await supabase.from("comments").update({ body: v.text }).eq("id", id).eq("author_id", viewer.id).select("id");
  if (error) return { ok: false, error: error.message };
  if (!data.length) return { ok: false, error: "You can only edit your own comments." };
  revalidatePath(`/posts/${postId}`);
  return { ok: true, message: "Comment updated" };
}

export async function deleteComment(id: string, postId: string): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "Please sign in again." };
  const supabase = await createClient();
  const { data, error } = await supabase.from("comments").delete().eq("id", id).select("id");
  if (error) return { ok: false, error: error.message };
  if (!data.length) return { ok: false, error: "You don't have permission to remove this comment." };
  revalidatePath(`/posts/${postId}`);
  return { ok: true, message: "Comment removed" };
}
