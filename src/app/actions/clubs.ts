"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { emailUsers } from "@/lib/notify";
import { CLUB_COLORS, CLUB_ICONS } from "@/lib/constants";
import type { ActionResult } from "@/lib/types";

export async function joinClub(clubId: string): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "Please sign in again." };
  const supabase = await createClient();
  const { error } = await supabase.from("club_members").insert({ club_id: clubId, user_id: viewer.id });
  if (error && error.code !== "23505") return { ok: false, error: error.message };
  revalidatePath("/", "layout");
  return { ok: true, message: "Welcome to the club! 🎉" };
}

export async function leaveClub(clubId: string): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "Please sign in again." };
  const supabase = await createClient();
  const { error } = await supabase.from("club_members").delete().eq("club_id", clubId).eq("user_id", viewer.id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/", "layout");
  return { ok: true, message: "You left the club" };
}

const requestSchema = z.object({
  name: z.string().trim().min(3, "At least 3 characters").max(50, "50 characters max"),
  description: z.string().trim().min(10, "Tell students what it's about (10+ characters)").max(300, "300 characters max"),
  reason: z.string().trim().min(10, "Explain why it's needed (10+ characters)").max(500, "500 characters max"),
  icon: z.enum(CLUB_ICONS),
  color: z.enum(CLUB_COLORS),
});

export async function requestClub(_: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "Please sign in again." };
  const parsed = requestSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    parsed.error.issues.forEach((i) => (fieldErrors[String(i.path[0])] ??= i.message));
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors };
  }

  const supabase = await createClient();
  const [{ data: existing }, { data: pending }] = await Promise.all([
    supabase.from("clubs").select("slug").ilike("name", parsed.data.name).maybeSingle(),
    supabase.from("club_requests").select("id").eq("requested_by", viewer.id).ilike("name", parsed.data.name).eq("status", "pending").maybeSingle(),
  ]);
  if (existing) return { ok: false, error: "A club with this name already exists.", fieldErrors: { name: "This club already exists" } };
  if (pending) return { ok: false, error: "You already have a pending request for this club." };

  const { error } = await supabase.from("club_requests").insert({ ...parsed.data, requested_by: viewer.id });
  if (error) return { ok: false, error: error.message };
  revalidatePath("/clubs/requests");
  revalidatePath("/admin");
  return { ok: true, message: "Request sent to the admins" };
}

export async function withdrawRequest(id: string): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "Please sign in again." };
  const supabase = await createClient();
  const { data, error } = await supabase.from("club_requests").delete().eq("id", id).eq("status", "pending").select("id");
  if (error) return { ok: false, error: error.message };
  if (!data.length) return { ok: false, error: "This request was already reviewed." };
  revalidatePath("/clubs/requests");
  return { ok: true, message: "Request withdrawn" };
}

/* ---------------- Admin ---------------- */

export async function reviewRequest(id: string, approve: boolean): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer?.isAdmin) return { ok: false, error: "Only admins can review club requests." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("review_club_request", { request_id: id, approve });
  if (error) return { ok: false, error: error.message };

  const { data: req } = await supabase.from("club_requests").select("name, requested_by").eq("id", id).single();
  if (req) {
    emailUsers(
      [req.requested_by],
      approve ? `"${req.name}" is now live on Campus Connect` : `Update on your club request "${req.name}"`,
      approve ? "Your club was approved 🎉" : "Your club request was declined",
      approve
        ? `Great news — the admins approved "${req.name}". You're its first member, so go say hello and invite your classmates.`
        : `The admins reviewed "${req.name}" and decided not to approve it right now. You're welcome to submit a revised request.`,
      approve ? "/clubs" : "/clubs/requests",
    );
  }
  revalidatePath("/", "layout");
  return { ok: true, message: approve ? "Club approved and created" : "Request rejected" };
}

export async function setModerator(clubId: string, userId: string, makeMod: boolean): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer?.isAdmin) return { ok: false, error: "Only admins can assign moderators." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_moderator", { target_club: clubId, target_user: userId, make_mod: makeMod });
  if (error) return { ok: false, error: error.message };

  if (makeMod) {
    const { data: club } = await supabase.from("clubs").select("name, slug").eq("id", clubId).single();
    if (club) {
      emailUsers([userId], `You're now a moderator of ${club.name}`, `You're a moderator of ${club.name}`,
        "An admin assigned you as a moderator. You can now pin, lock and remove posts and comments in this club.", `/c/${club.slug}`, "Open the club");
    }
  }
  revalidatePath("/", "layout");
  return { ok: true, message: makeMod ? "Moderator assigned" : "Moderator removed" };
}

const clubEditSchema = z.object({
  name: z.string().trim().min(3).max(50),
  description: z.string().trim().min(10, "Description needs 10+ characters").max(300),
  icon: z.enum(CLUB_ICONS),
  color: z.enum(CLUB_COLORS),
});

export async function updateClub(id: string, input: Record<string, string>): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer?.isAdmin) return { ok: false, error: "Only admins can edit clubs." };
  const parsed = clubEditSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  const supabase = await createClient();
  const { error } = await supabase.from("clubs").update(parsed.data).eq("id", id);
  if (error) return { ok: false, error: error.code === "23505" ? "Another club already uses that name." : error.message };
  revalidatePath("/", "layout");
  return { ok: true, message: "Club updated" };
}

export async function deleteClub(id: string): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer?.isAdmin) return { ok: false, error: "Only admins can delete clubs." };
  const supabase = await createClient();
  const { error } = await supabase.from("clubs").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/", "layout");
  return { ok: true, message: "Club deleted" };
}
