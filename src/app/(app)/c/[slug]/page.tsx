import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Flame, ImageIcon, Link2, MessageCircle, Settings2, ShieldCheck, Sparkles, TrendingUp, Users } from "@/components/ui/icons";
import { canModerate, isMember, requireViewer } from "@/lib/auth";
import { getFeed, type FeedSort } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { PostCard } from "@/components/posts/post-card";
import { Segmented } from "@/components/ui/segmented";
import { EmptyState } from "@/components/ui/empty-state";
import { ClubIcon } from "@/components/ui/club-icon";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { JoinButton } from "@/components/clubs/join-button";
import { formatDate, pluralize } from "@/lib/utils";
import type { Club } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/c/[slug]">) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("clubs").select("name").eq("slug", slug).maybeSingle();
  return { title: data?.name ?? "Club" };
}

export default async function ClubPage({ params, searchParams }: PageProps<"/c/[slug]">) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const sort = (["hot", "new", "top"].includes(sp.sort as string) ? sp.sort : "hot") as FeedSort;
  const viewer = await requireViewer();
  const supabase = await createClient();

  const { data: clubRow } = await supabase.from("club_directory").select("*").eq("slug", slug).maybeSingle();
  if (!clubRow) notFound();
  const club = clubRow as Club;

  const [posts, { data: members }] = await Promise.all([
    getFeed(viewer, { clubIds: [club.id], sort, pinnedFirst: true }),
    supabase
      .from("club_members")
      .select("user_id, is_moderator, joined_at, profile:profiles(id, full_name, admin_title, avatar_url)")
      .eq("club_id", club.id)
      .order("is_moderator", { ascending: false })
      .order("joined_at"),
  ]);

  type Member = { user_id: string; is_moderator: boolean; profile: { id: string; full_name: string; admin_title: string | null; avatar_url: string | null } };
  const memberList = (members ?? []) as unknown as Member[];
  const moderators = memberList.filter((m) => m.is_moderator);
  const joined = isMember(viewer, club.id);
  const moderating = canModerate(viewer, club.id);

  return (
    <div className="space-y-2.5">
      {/* Club header */}
      <section className="card relative overflow-hidden p-5 sm:p-7">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -left-10 size-80 rounded-full blur-3xl"
          style={{ background: `radial-gradient(circle, var(--c-${club.color}) 0%, transparent 70%)` }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -bottom-32 size-80 rounded-full opacity-70 blur-3xl"
          style={{ background: `radial-gradient(circle, var(--c-${club.color}) 0%, transparent 70%)` }}
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <ClubIcon icon={club.icon} color={club.color} size={88} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-[32px] leading-tight font-extrabold sm:text-[38px]">{club.name}</h1>
              {moderating && <Badge tone="success"><ShieldCheck /> {viewer.isAdmin ? "Admin" : "You moderate"}</Badge>}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted">
              <span className="rounded-full bg-surface-3 px-2.5 py-1">c/{club.slug}</span>
              <span className="rounded-full bg-surface-3 px-2.5 py-1">{pluralize(club.member_count, "member")}</span>
              <span className="rounded-full bg-surface-3 px-2.5 py-1">{pluralize(club.post_count, "post")}</span>
            </div>
          </div>
          <div className="flex gap-2">
            {viewer.isAdmin && <LinkButton href={`/admin/clubs/${club.id}`} variant="secondary" size="md"><Settings2 /> Manage</LinkButton>}
            <JoinButton clubId={club.id} clubName={club.name} joined={joined} isModerator={viewer.memberships.get(club.id) === true} size="md" />
          </div>
        </div>
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-3">
          {joined || moderating ? (
            <Link href={`/submit?club=${club.slug}`} className="card card-hover flex items-center gap-3 rounded-full! p-2">
              <Avatar id={viewer.id} name={viewer.profile.full_name} src={viewer.profile.avatar_url} />
              <span className="field flex-1 !rounded-full text-faint">Start a discussion in {club.name}…</span>
              <span className="hidden gap-1 text-muted sm:flex">
                <span className="grid size-9 place-items-center rounded-full hover:bg-surface-3"><ImageIcon className="size-4" /></span>
                <span className="grid size-9 place-items-center rounded-full hover:bg-surface-3"><Link2 className="size-4" /></span>
              </span>
            </Link>
          ) : (
            <div className="flex items-center gap-3 rounded-[20px] border border-dashed border-line-strong p-4 text-sm text-muted">
              <Users className="size-5 shrink-0" />
              <span className="flex-1">Join {club.name} to post and comment. You can still read everything.</span>
            </div>
          )}

          <Segmented
            active={sort}
            items={[
              { value: "hot", label: "Hot", href: `/c/${club.slug}?sort=hot`, icon: Flame },
              { value: "new", label: "New", href: `/c/${club.slug}?sort=new`, icon: Sparkles },
              { value: "top", label: "Top", href: `/c/${club.slug}?sort=top`, icon: TrendingUp },
            ]}
          />

          {posts.length ? (
            <div className="space-y-2.5">
              {posts.map((p) => <PostCard key={p.id} post={p} viewerId={viewer.id} showClub={false} />)}
            </div>
          ) : (
            <EmptyState
              icon={MessageCircle}
              title="No discussions yet"
              description={joined ? "Kick things off — ask a question, share a resource or post an update." : "Join the club and start the first conversation."}
              action={joined ? <LinkButton href={`/submit?club=${club.slug}`} variant="accent">Create the first post</LinkButton> : undefined}
            />
          )}
        </div>

        <aside className="space-y-3 xl:sticky xl:top-24 xl:self-start">
          <div className="card p-5">
            <h3 className="font-display text-lg font-bold">About</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">{club.description}</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-[18px] bg-surface-2 p-3 ring-1 ring-line ring-inset">
                <p className="font-display text-[28px] leading-none font-extrabold">{club.member_count}</p>
                <p className="mt-1 text-xs font-semibold text-muted">Members</p>
              </div>
              <div className="tile-pop !rounded-[18px] p-3">
                <p className="font-display text-[28px] leading-none font-extrabold">{club.post_count}</p>
                <p className="mt-1 text-xs font-semibold opacity-70">Posts</p>
              </div>
            </div>
            <p className="mt-4 flex items-center gap-1.5 text-xs text-muted"><CalendarDays className="size-3.5" /> Created {formatDate(club.created_at)}</p>
          </div>

          <div className="card p-5">
            <h3 className="font-display text-lg font-bold">Moderators</h3>
            {moderators.length ? (
              <ul className="mt-3 space-y-2">
                {moderators.map((m) => (
                  <li key={m.user_id}>
                    <Link href={`/u/${m.user_id}`} className="flex items-center gap-2.5 text-sm font-medium hover:underline">
                      <Avatar id={m.user_id} name={m.profile.full_name} src={m.profile.avatar_url} size={30} /> {m.profile.full_name}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted">No moderators assigned yet. Admins moderate this club in the meantime.</p>
            )}
          </div>

          {memberList.length > 0 && (
            <div className="card p-5">
              <h3 className="font-display text-lg font-bold">Members</h3>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {memberList.slice(0, 18).map((m) => (
                  <Link key={m.user_id} href={`/u/${m.user_id}`} title={m.profile.full_name}>
                    <Avatar id={m.user_id} name={m.profile.full_name} src={m.profile.avatar_url} size={34} />
                  </Link>
                ))}
                {memberList.length > 18 && <span className="grid h-[34px] place-items-center rounded-full bg-surface-3 px-2.5 text-xs font-semibold text-muted">+{memberList.length - 18}</span>}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
