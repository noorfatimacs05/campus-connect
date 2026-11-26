import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Crown, Hash, MessageCircle } from "@/components/ui/icons";
import { requireViewer } from "@/lib/auth";
import { getFeed } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ClubIcon } from "@/components/ui/club-icon";
import { EmptyState } from "@/components/ui/empty-state";
import { PostCard } from "@/components/posts/post-card";
import { Orbs } from "@/components/ui/orbs";
import { ProfileForm } from "./profile-form";
import { formatDate } from "@/lib/utils";
import type { Profile } from "@/lib/types";

export const metadata = { title: "Profile" };

export default async function ProfilePage({ params }: PageProps<"/u/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const viewer = await requireViewer();
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const profile = data as Profile;
  const isMe = viewer.id === id;

  const [{ data: memberships }, { data: postIds }] = await Promise.all([
    supabase.from("club_members").select("is_moderator, club:clubs(id, slug, name, icon, color)").eq("user_id", id),
    supabase.from("posts").select("id").eq("author_id", id).order("created_at", { ascending: false }).limit(20),
  ]);
  const posts = await getFeed(viewer, { ids: (postIds ?? []).map((p) => p.id), sort: "new" });
  type M = { is_moderator: boolean; club: { id: string; slug: string; name: string; icon: string; color: string } };
  const clubs = (memberships ?? []) as unknown as M[];

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="space-y-3 lg:sticky lg:top-24 lg:self-start">
        <div className="relative isolate">
          <Orbs preset="brand" />
          <div className="card overflow-hidden p-2">
            <div className="relative h-28 overflow-hidden rounded-[18px] bg-[linear-gradient(135deg,#dcd2ff_0%,#cfe6ff_45%,#ffd9ea_100%)] dark:bg-[linear-gradient(135deg,#2a1f6e_0%,#0f2f5c_50%,#42173a_100%)]">
              <span className="absolute top-5 left-8 size-1.5 rounded-full bg-white/90" />
              <span className="absolute top-12 right-12 size-1 rounded-full bg-white/90" />
              <span className="absolute right-24 bottom-6 size-2 rounded-full bg-white/70" />
              <span className="absolute -right-6 -bottom-10 size-28 rounded-full bg-white/30 blur-xl" />
            </div>
            <div className="px-4 pb-4">
              <span className="relative -mt-12 inline-block rounded-[26px] bg-surface p-1.5 dark:bg-[#161827]">
                <Avatar id={profile.id} name={profile.full_name} src={profile.avatar_url} size={84} className="!rounded-[22px]" />
              </span>
              <h1 className="mt-2 font-display text-[26px] leading-tight font-extrabold">{profile.full_name}</h1>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {profile.admin_title && <Badge tone="pop"><Crown /> {profile.admin_title}</Badge>}
                <Badge tone="neutral"><Hash /> {profile.roll_number}</Badge>
              </div>
              {profile.bio && <p className="mt-3 text-sm leading-relaxed text-ink-2">{profile.bio}</p>}
              <div className="mt-4 grid grid-cols-3 gap-1.5">
                {[
                  { label: "Posts", value: posts.length },
                  { label: "Clubs", value: clubs.length },
                  { label: "Moderating", value: clubs.filter((m) => m.is_moderator).length },
                ].map((s) => (
                  <div key={s.label} className="rounded-[16px] bg-surface-2 p-2.5 text-center ring-1 ring-line ring-inset">
                    <p className="font-display text-xl leading-none font-extrabold tabular-nums">{s.value}</p>
                    <p className="mt-1 text-[11px] font-semibold text-muted">{s.label}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 flex items-center gap-1.5 text-xs font-medium text-muted"><CalendarDays className="size-3.5" /> Joined {formatDate(profile.created_at)}</p>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="font-display text-lg font-bold">Clubs</h2>
          {clubs.length ? (
            <ul className="mt-3 space-y-1">
              {clubs.map((m) => (
                <li key={m.club.id}>
                  <Link href={`/c/${m.club.slug}`} className="flex items-center gap-2.5 rounded-full p-1.5 pr-3 text-sm font-semibold transition-colors hover:bg-surface-2">
                    <ClubIcon icon={m.club.icon} color={m.club.color} size={28} />
                    <span className="flex-1 truncate">{m.club.name}</span>
                    {m.is_moderator && <span className="rounded-full bg-success-soft px-1.5 py-px text-[9.5px] font-extrabold text-success">MOD</span>}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-muted">Not in any clubs yet.</p>
          )}
        </div>
      </aside>

      <div className="min-w-0 space-y-3">
        {isMe && (
          <section className="card p-5 sm:p-6">
            <h2 className="mb-4 font-display text-xl font-bold">Your profile</h2>
            <ProfileForm name={profile.full_name} bio={profile.bio} email={viewer.email} />
          </section>
        )}
        <section>
          <h2 className="mb-3 font-display text-2xl font-bold">{isMe ? "Your posts" : "Posts"}</h2>
          {posts.length ? (
            <div className="space-y-2.5">{posts.map((p) => <PostCard key={p.id} post={p} viewerId={viewer.id} />)}</div>
          ) : (
            <EmptyState icon={MessageCircle} title="No posts yet" description={isMe ? "Your posts across all clubs will show up here." : "This student hasn't posted yet."} />
          )}
        </section>
      </div>
    </div>
  );
}
