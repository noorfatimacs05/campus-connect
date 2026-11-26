import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export type Viewer = {
  id: string;
  email: string;
  profile: Profile;
  isAdmin: boolean;
  /** club_id -> is_moderator */
  memberships: Map<string, boolean>;
};

/**
 * Data Access Layer entry point. Reads the session once per request (React cache)
 * and returns the signed-in user with their role and club memberships.
 */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const uid = data?.claims?.sub;
  if (!uid) return null;

  const [{ data: profile }, { data: memberships }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", uid).single(),
    supabase.from("club_members").select("club_id, is_moderator").eq("user_id", uid),
  ]);
  if (!profile) return null;

  return {
    id: uid,
    email: (data.claims.email as string) ?? "",
    profile: profile as Profile,
    isAdmin: profile.role === "admin",
    memberships: new Map((memberships ?? []).map((m) => [m.club_id, m.is_moderator])),
  };
});

export async function requireViewer() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  return viewer;
}

export async function requireAdminPage() {
  const viewer = await requireViewer();
  if (!viewer.isAdmin) redirect("/home?denied=admin");
  return viewer;
}

/** Admins moderate every club; moderators only the clubs they're assigned to. */
export function canModerate(viewer: Viewer, clubId: string) {
  return viewer.isAdmin || viewer.memberships.get(clubId) === true;
}

export function isMember(viewer: Viewer, clubId: string) {
  return viewer.memberships.has(clubId);
}
