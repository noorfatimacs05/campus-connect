import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "@/components/ui/icons";
import { requireAdminPage } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ClubIcon } from "@/components/ui/club-icon";
import { CLUB_ORB, Orbs } from "@/components/ui/orbs";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { AssignModerator, RemoveModerator } from "../../admin-controls";
import { ClubEditor } from "./club-editor";
import { timeAgo } from "@/lib/utils";
import type { Club } from "@/lib/types";

export const metadata = { title: "Manage club" };

export default async function ManageClubPage({ params }: PageProps<"/admin/clubs/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  await requireAdminPage();
  const supabase = await createClient();
  const [{ data: clubRow }, { data: members }, { data: users }] = await Promise.all([
    supabase.from("club_directory").select("*").eq("id", id).maybeSingle(),
    supabase.from("club_members").select("user_id, is_moderator, joined_at, profile:profiles(full_name, roll_number)").eq("club_id", id).order("is_moderator", { ascending: false }).order("joined_at"),
    supabase.from("profiles").select("id, full_name, roll_number").order("full_name"),
  ]);
  if (!clubRow) notFound();
  const club = clubRow as Club;
  type M = { user_id: string; is_moderator: boolean; joined_at: string; profile: { full_name: string; roll_number: string } };
  const list = (members ?? []) as unknown as M[];

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/admin?tab=clubs" className="glass-btn mb-5 inline-flex h-9 items-center gap-1.5 rounded-full pr-4 pl-3 text-sm font-semibold text-ink-2 transition-colors hover:text-ink"><ArrowLeft className="size-4" /> Admin console</Link>
      <div className="relative isolate mb-3">
      <Orbs preset="corner" tone={CLUB_ORB[club.color]} />
      <div className="card flex flex-wrap items-center gap-4 p-5 sm:p-6">
        <ClubIcon icon={club.icon} color={club.color} size={64} />
        <div className="flex-1">
          <h1 className="font-display text-[30px] leading-tight font-extrabold">Manage {club.name}</h1>
          <p className="mt-1 text-sm font-medium text-muted">{club.member_count} members · {club.post_count} posts</p>
        </div>
        <LinkButton href={`/c/${club.slug}`} variant="secondary"><ExternalLink /> View club</LinkButton>
      </div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_1fr]">
        <section className="card p-5 sm:p-6">
          <h2 className="mb-4 font-display text-xl font-bold">Details</h2>
          <ClubEditor club={club} />
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="font-display text-xl font-bold">Moderators & members</h2>
          <p className="mt-1 mb-4 text-sm text-muted">Assign any student — they&apos;ll be added to the club if they aren&apos;t a member.</p>
          <AssignModerator clubs={[{ id: club.id, name: club.name }]} users={users ?? []} defaultClubId={club.id} />
          <ul className="mt-4 max-h-[420px] space-y-1 overflow-y-auto">
            {list.map((m) => (
              <li key={m.user_id} className="flex items-center gap-2.5 rounded-full p-1.5 pr-2 transition-colors hover:bg-surface-2">
                <Avatar id={m.user_id} name={m.profile.full_name} size={30} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{m.profile.full_name}</span>
                  <span className="block text-xs text-muted">{m.profile.roll_number} · joined {timeAgo(m.joined_at)}</span>
                </span>
                {m.is_moderator && (
                  <>
                    <Badge tone="success">MOD</Badge>
                    <RemoveModerator clubId={club.id} userId={m.user_id} name={m.profile.full_name} clubName={club.name} />
                  </>
                )}
              </li>
            ))}
            {!list.length && <li className="p-3 text-center text-sm text-muted">No members yet.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
