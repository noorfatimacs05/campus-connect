"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getViewer, canModerate, isMember } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/types";

const postSchema = z.object({
  club_id: z.uuid("Pick a club to post in"),
  title: z.string().trim().min(3, "Title needs at least 3 characters").max(140, "Keep the title under 140 characters"),
  body: z.string().trim().max(5000, "Post is too long (5000 characters max)").default(""),
  link_url: z
    .string()
    .trim()
    .transform((s) => (s && !/^https?:\/\//i.test(s) ? `https://${s}` : s))
    .pipe(z.union([z.literal(""), z.url("Enter a valid link")]))
    .default(""),
  attachment_path: z.string().default(""),
  attachment_name: z.string().max(200).default(""),
});

function errorsOf(error: z.ZodError) {
  const out: Record<string, string> = {};
  error.issues.forEach((i) => (out[String(i.path[0])] ??= i.message));
  return out;
}

export async function createPost(input: Record<string, string>): Promise<ActionResult<{ id: string }>> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "Your session expired. Please sign in again." };
  const parsed = postSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: errorsOf(parsed.error) };
  const p = parsed.data;

  if (!isMember(viewer, p.club_id) && !canModerate(viewer, p.club_id)) {
    return { ok: false, error: "Join this club before posting in it." };
  }
  if (p.attachment_path && !p.attachment_path.startsWith(`${viewer.id}/`)) {
    return { ok: false, error: "Invalid attachment." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("posts")
    .insert({
      club_id: p.club_id,
      author_id: viewer.id,
      title: p.title,
      body: p.body,
      link_url: p.link_url || null,
      attachment_path: p.attachment_path || null,
      attachment_name: p.attachment_name || null,
    })
    .select("id, clubs(slug)")
    .single();
  if (error) return { ok: false, error: error.message };

  revalidatePath("/home");
  revalidatePath(`/c/${(data.clubs as unknown as { slug: string }).slug}`);
  return { ok: true, message: "Post published", data: { id: data.id } };
}

export async function updatePost(id: string, input: { title: string; body: string; link_url: string }): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "Please sign in again." };
  const parsed = postSchema.pick({ title: true, body: true, link_url: true }).safeParse(input);
  if (!parsed.success) return { ok: false, error: Object.values(errorsOf(parsed.error))[0] ?? "Invalid input" };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("posts")
    .update({ title: parsed.data.title, body: parsed.data.body, link_url: parsed.data.link_url || null })
    .eq("id", id)
    .eq("author_id", viewer.id)
    .select("id");
  if (error) return { ok: false, error: error.message };
  if (!data.length) return { ok: false, error: "You can only edit your own posts." };
  revalidatePath(`/posts/${id}`);
  return { ok: true, message: "Post updated" };
}

export async function deletePost(id: string): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "Please sign in again." };
  const supabase = await createClient();
  const { data, error } = await supabase.from("posts").delete().eq("id", id).select("attachment_path");
  if (error) return { ok: false, error: error.message };
  if (!data.length) return { ok: false, error: "You don't have permission to delete this post." };
  if (data[0].attachment_path && !/^https?:\/\//i.test(data[0].attachment_path)) await supabase.storage.from("attachments").remove([data[0].attachment_path]);
  revalidatePath("/", "layout");
  return { ok: true, message: "Post deleted" };
}

/** Moderator tools: pin to the top of the club, or lock to stop new comments. RLS + trigger enforce the role. */
export async function setPostFlag(id: string, flag: "is_pinned" | "is_locked", value: boolean): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "Please sign in again." };
  const supabase = await createClient();
  const { data, error } = await supabase.from("posts").update({ [flag]: value }).eq("id", id).select("id, club_id");
  if (error) return { ok: false, error: error.message.includes("moderator") ? "Only this club's moderators can do that." : error.message };
  if (!data.length) return { ok: false, error: "Only this club's moderators can do that." };
  revalidatePath("/", "layout");
  const labels = { is_pinned: value ? "Post pinned" : "Post unpinned", is_locked: value ? "Comments locked" : "Comments unlocked" };
  return { ok: true, message: labels[flag] };
}

export async function vote(postId: string, value: -1 | 0 | 1): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "Please sign in again." };
  const supabase = await createClient();
  const { error } =
    value === 0
      ? await supabase.from("post_votes").delete().eq("post_id", postId).eq("user_id", viewer.id)
      : await supabase.from("post_votes").upsert({ post_id: postId, user_id: viewer.id, value });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function toggleBookmark(postId: string, save: boolean): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "Please sign in again." };
  const supabase = await createClient();
  const { error } = save
    ? await supabase.from("bookmarks").upsert({ post_id: postId, user_id: viewer.id })
    : await supabase.from("bookmarks").delete().eq("post_id", postId).eq("user_id", viewer.id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/bookmarks");
  return { ok: true, message: save ? "Saved to bookmarks" : "Removed from bookmarks" };
}
