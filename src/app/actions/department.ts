"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { emailUsers } from "@/lib/notify";
import { formatDateTime, fromLocalInput } from "@/lib/utils";
import { ANNOUNCEMENT_CATEGORIES, EVENT_CATEGORIES } from "@/lib/constants";
import type { ActionResult } from "@/lib/types";

const optionalUrl = z
  .string()
  .trim()
  .transform((s) => (s && !/^https?:\/\//i.test(s) ? `https://${s}` : s))
  .pipe(z.union([z.literal(""), z.url("Enter a valid link")]))
  .default("");

function errorsOf(error: z.ZodError) {
  const out: Record<string, string> = {};
  error.issues.forEach((i) => (out[String(i.path[0])] ??= i.message));
  return out;
}

/* ---------------- Announcements (admins only; enforced by RLS too) ---------------- */

const announcementSchema = z.object({
  title: z.string().trim().min(3, "Title needs 3+ characters").max(140),
  body: z.string().trim().min(1, "Write the announcement").max(5000),
  category: z.enum(ANNOUNCEMENT_CATEGORIES.map((c) => c.value) as [string, ...string[]]),
  link_url: optionalUrl,
  attachment_path: z.string().default(""),
  attachment_name: z.string().default(""),
});

export async function saveAnnouncement(id: string | null, input: Record<string, string>): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer?.isAdmin) return { ok: false, error: "Only admins can publish announcements." };
  const parsed = announcementSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: errorsOf(parsed.error) };
  const a = parsed.data;
  if (a.attachment_path && !a.attachment_path.startsWith(`${viewer.id}/`) && !id) return { ok: false, error: "Invalid attachment." };

  const row = {
    title: a.title,
    body: a.body,
    category: a.category,
    link_url: a.link_url || null,
    attachment_path: a.attachment_path || null,
    attachment_name: a.attachment_name || null,
  };
  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("announcements").update(row).eq("id", id)
    : await supabase.from("announcements").insert({ ...row, author_id: viewer.id });
  if (error) return { ok: false, error: error.message };

  if (!id) {
    emailUsers("all", `📣 ${a.title}`, a.title, `${a.body}\n\n— ${viewer.profile.admin_title ?? "Admin"}, CS Department`, "/announcements", "Read on Campus Connect");
  }
  revalidatePath("/announcements");
  revalidatePath("/home");
  return { ok: true, message: id ? "Announcement updated" : "Announcement published" };
}

export async function deleteAnnouncement(id: string): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer?.isAdmin) return { ok: false, error: "Only admins can delete announcements." };
  const supabase = await createClient();
  const { error } = await supabase.from("announcements").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/announcements");
  revalidatePath("/home");
  return { ok: true, message: "Announcement deleted" };
}

/* ---------------- Events ---------------- */

const eventSchema = z
  .object({
    title: z.string().trim().min(3, "Title needs 3+ characters").max(140),
    description: z.string().trim().min(1, "Add a short description").max(2000),
    venue: z.string().trim().min(2, "Where is it happening?").max(100),
    category: z.enum(EVENT_CATEGORIES.map((c) => c.value) as [string, ...string[]]),
    starts_at: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Pick a date and start time"),
    ends_at: z.string().regex(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})?$/).default(""),
  })
  .refine((e) => !e.ends_at || e.ends_at > e.starts_at, { path: ["ends_at"], message: "End time must be after the start" });

export async function saveEvent(id: string | null, input: Record<string, string>): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer?.isAdmin) return { ok: false, error: "Only admins can manage events." };
  const parsed = eventSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: errorsOf(parsed.error) };
  const e = parsed.data;
  const row = {
    title: e.title,
    description: e.description,
    venue: e.venue,
    category: e.category,
    starts_at: fromLocalInput(e.starts_at),
    ends_at: e.ends_at ? fromLocalInput(e.ends_at) : null,
  };

  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("events").update(row).eq("id", id)
    : await supabase.from("events").insert({ ...row, created_by: viewer.id });
  if (error) return { ok: false, error: error.message };

  if (!id) {
    emailUsers("all", `New event: ${e.title}`, e.title, `${formatDateTime(row.starts_at)}\n${e.venue}\n\n${e.description}`, "/events", "View in calendar");
  }
  revalidatePath("/events");
  revalidatePath("/home");
  return { ok: true, message: id ? "Event updated" : "Event created" };
}

/** Cancelling keeps the event visible (struck through) so students aren't confused; it can be restored. */
export async function setEventStatus(id: string, status: "scheduled" | "cancelled"): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer?.isAdmin) return { ok: false, error: "Only admins can manage events." };
  const supabase = await createClient();
  const { data, error } = await supabase.from("events").update({ status }).eq("id", id).select("title").single();
  if (error) return { ok: false, error: error.message };
  if (status === "cancelled") {
    emailUsers("all", `Cancelled: ${data.title}`, `${data.title} has been cancelled`, "This department event will no longer take place. Check the calendar for other upcoming events.", "/events", "Open calendar");
  }
  revalidatePath("/events");
  revalidatePath("/home");
  return { ok: true, message: status === "cancelled" ? "Event cancelled — students were notified" : "Event restored" };
}

export async function deleteEvent(id: string): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer?.isAdmin) return { ok: false, error: "Only admins can manage events." };
  const supabase = await createClient();
  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/events");
  revalidatePath("/home");
  return { ok: true, message: "Event deleted" };
}

/* ---------------- Profile & roles ---------------- */

export async function updateProfile(_: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "Please sign in again." };
  const full_name = String(formData.get("full_name") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();
  if (full_name.length < 2 || full_name.length > 60) return { ok: false, error: "Name must be 2–60 characters.", fieldErrors: { full_name: "2–60 characters" } };
  if (bio.length > 200) return { ok: false, error: "Bio is limited to 200 characters.", fieldErrors: { bio: "200 characters max" } };
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ full_name, bio }).eq("id", viewer.id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/", "layout");
  return { ok: true, message: "Profile saved" };
}

export async function setUserRole(userId: string, role: "student" | "admin", title: string | null): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer?.isAdmin) return { ok: false, error: "Only admins can change roles." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_user_role", { target_user: userId, new_role: role, new_title: title ?? "" });
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin");
  return { ok: true, message: role === "admin" ? `Promoted to ${title}` : "Admin access removed" };
}

/* ---------------- Notifications ---------------- */

export async function markNotificationsRead(ids?: string[]): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "Please sign in again." };
  const supabase = await createClient();
  let q = supabase.from("notifications").update({ is_read: true }).eq("user_id", viewer.id).eq("is_read", false);
  if (ids) q = q.in("id", ids);
  const { error } = await q;
  if (error) return { ok: false, error: error.message };
  revalidatePath("/", "layout");
  return { ok: true, message: ids ? undefined : "All caught up ✨" };
}

export async function clearNotifications(): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "Please sign in again." };
  const supabase = await createClient();
  const { error } = await supabase.from("notifications").delete().eq("user_id", viewer.id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/", "layout");
  return { ok: true, message: "Notifications cleared" };
}
