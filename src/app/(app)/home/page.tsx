import Link from "next/link";
import { ArrowRight, ArrowUpRight, Compass, Flame, Megaphone, PenLine, Sparkles, TrendingUp } from "@/components/ui/icons";
import { BookmarkSimple } from "@phosphor-icons/react/dist/ssr/BookmarkSimple";
import { Bell as PhBell } from "@phosphor-icons/react/dist/ssr/Bell";
import { Plus as PhPlus } from "@phosphor-icons/react/dist/ssr/Plus";
import { User } from "@phosphor-icons/react/dist/ssr/User";
import { requireViewer } from "@/lib/auth";
import { getFeed, getUnreadCount, type FeedSort } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { PostCard } from "@/components/posts/post-card";
import { Segmented } from "@/components/ui/segmented";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/button";
import { ClubIcon } from "@/components/ui/club-icon";
import { Avatar } from "@/components/ui/avatar";
import { JoinButton } from "@/components/clubs/join-button";
import { EventListItem } from "@/components/events/event-tile";
import { WelcomeToast } from "./welcome-toast";
import { timeAgo, pluralize } from "@/lib/utils";
import type { Announcement, Club, EventRow } from "@/lib/types";

export const metadata = { title: "Home" };

function greeting() {
  const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Karachi" }).format(new Date()));
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function AnnouncementStrip({ a }: { a: Announcement }) {
  return (
    <Link href={`/announcements#a-${a.id}`} className="card card-hover group flex items-center gap-3 !rounded-full py-2 pr-3 pl-2">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-pop text-pop-ink"><Megaphone className="size-4" /></span>
      <span className="min-w-0 flex-1 truncate text-sm">
        <span className="font-semibold text-muted">{timeAgo(a.published_at)}</span>
        <span className="mx-2 text-faint">·</span>
        <span className="font-semibold">{a.title}</span>
      </span>
      <ArrowUpRight className="size-4 shrink-0 text-faint transition-colors group-hover:text-ink" />
    </Link>
  );
}

export default async function HomePage({ searchParams }: PageProps<"/home">) {
  const sp = await searchParams;
  const sort = (["hot", "new", "top"].includes(sp.sort as string) ? sp.sort : "hot") as FeedSort;
  const viewer = await requireViewer();
  const supabase = await createClient();
  const clubIds = [...viewer.memberships.keys()];
  const now = new Date().toISOString();

  const [posts, unread, { data: events }, { data: latest }, { data: suggestions }, { data: mine }, { count: saved }] = await Promise.all([
    getFeed(viewer, { clubIds, sort }),
    getUnreadCount(viewer),
    supabase.from("events").select("*").gte("starts_at", now).eq("status", "scheduled").order("starts_at").limit(3),
    supabase.from("announcements").select("*, author:profiles(full_name, admin_title)").order("published_at", { ascending: false }).limit(1),
    supabase.from("club_directory").select("*").order("member_count", { ascending: false }).limit(8),
    clubIds.length ? supabase.from("club_directory").select("*").in("id", clubIds).order("name") : Promise.resolve({ data: [] }),
    supabase.from("bookmarks").select("post_id", { count: "exact", head: true }).eq("user_id", viewer.id),
  ]);

  const announcement = (latest?.[0] ?? null) as Announcement | null;
  const suggested = ((suggestions ?? []) as Club[]).filter((c) => !viewer.memberships.has(c.id)).slice(0, 3);
  const myClubs = (mine ?? []) as Club[];
  const moderating = [...viewer.memberships.values()].filter(Boolean).length;
  const { profile } = viewer;
  const firstName = profile.full_name.split(" ")[0];

  const shortcuts = [
    { href: "/bookmarks", label: "Saved", icon: BookmarkSimple, tone: "peach", meta: saved ? `${saved} posts` : "Posts" },
    { href: "/notifications", label: "Alerts", icon: PhBell, tone: "sky", meta: unread ? `${unread} new` : "All caught up" },
    { href: `/u/${viewer.id}`, label: "Profile", icon: User, tone: "mint", meta: "Settings" },
    { href: "/clubs/new", label: "New club", icon: PhPlus, tone: "lavender", meta: "Request" },
  ];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[264px_minmax(0,1fr)] xl:grid-cols-[264px_minmax(0,1fr)_316px]">
      <WelcomeToast welcome={sp.welcome === "1"} reset={sp.reset === "1"} denied={sp.denied === "admin"} name={firstName} />

      {/* Left column */}
      <aside className="hidden space-y-3 lg:sticky lg:top-[92px] lg:block lg:self-start">
        <section className="tile-brand relative overflow-hidden p-5">
          <div className="pointer-events-none absolute -top-16 -right-14 size-48 rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.38)_0%,transparent_65%)] blur-xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-12 size-48 rounded-full bg-[radial-gradient(circle,#ff8fc8_0%,transparent_65%)] opacity-60 blur-2xl" />
          <div className="relative">
            <div className="flex items-center gap-3">
              <span className="rounded-full p-0.5 ring-2 ring-white/40"><Avatar id={viewer.id} name={profile.full_name} src={profile.avatar_url} size={44} /></span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white/70">{greeting()}</p>
                <p className="truncate font-display text-[22px] leading-tight font-bold">{firstName}</p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-3 rounded-[18px] bg-white/14 py-3 text-center shadow-[inset_0_1px_0_rgb(255_255_255/0.25)] backdrop-blur-md">
              {[
                { v: clubIds.length, l: "Clubs" },
                { v: moderating, l: "Moderate" },
                { v: events?.length ?? 0, l: "Events" },
              ].map((s, i) => (
                <div key={s.l} className={i ? "border-l border-white/15" : ""}>
                  <p className="font-display text-[22px] leading-none font-bold tabular-nums">{s.v}</p>
                  <p className="mt-1 text-[10.5px] font-semibold text-white/70">{s.l}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Shortcut tiles use Phosphor duotone glyphs (the custom set is for posts and the top menu). */}
        <section className="card grid grid-cols-2 gap-1.5 p-1.5">
          {shortcuts.map(({ href, label, icon: Icon, tone, meta }) => (
            <Link key={href} href={href} className="group relative flex flex-col gap-3 rounded-[20px] bg-surface-2 p-3.5 ring-1 ring-line transition-all duration-200 ring-inset hover:-translate-y-0.5 hover:bg-surface hover:ring-line-strong active:translate-y-0 active:scale-[0.98]">
              <ArrowUpRight className="absolute top-3 right-3 size-4 text-faint opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:text-ink" />
              <span className="grid size-10 place-items-center rounded-[14px] transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6" style={{ background: `var(--c-${tone})`, color: `var(--c-${tone}-fg)` }}><Icon weight="duotone" className="size-[20px]" /></span>
              <span>
                <span className="block text-[13.5px] font-bold">{label}</span>
                <span className="block text-[11px] font-semibold text-muted">{meta}</span>
              </span>
            </Link>
          ))}
        </section>

        <section className="card p-3">
          <div className="mb-1.5 flex items-center justify-between px-1.5">
            <h3 className="text-[13px] font-bold">Your clubs</h3>
            <Link href="/clubs" className="text-xs font-semibold text-muted hover:text-ink">Browse</Link>
          </div>
          {myClubs.length ? (
            <div className="scrollbar-none max-h-[280px] space-y-0.5 overflow-y-auto">
              {myClubs.map((c) => (
                <Link key={c.id} href={`/c/${c.slug}`} className="flex items-center gap-2.5 rounded-[16px] p-1.5 transition-colors hover:bg-surface-2">
                  <ClubIcon icon={c.icon} color={c.color} size={32} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-semibold">{c.name}</span>
                    <span className="block text-[11px] text-muted">{pluralize(c.member_count, "member")}</span>
                  </span>
                  {viewer.memberships.get(c.id) && <span className="rounded-full bg-accent-soft px-1.5 py-px text-[9.5px] font-extrabold text-accent-ink">MOD</span>}
                </Link>
              ))}
            </div>
          ) : (
            <Link href="/clubs" className="block rounded-[16px] border border-dashed border-line-strong p-3 text-[13px] text-muted transition-colors hover:border-accent hover:text-ink">
              You haven&apos;t joined any clubs yet. <span className="font-semibold text-accent-ink">Explore →</span>
            </Link>
          )}
        </section>
      </aside>

      {/* Feed */}
      <div className="min-w-0 space-y-3">
        <header className="flex flex-wrap items-end justify-between gap-3 px-1 pt-1">
          <div>
            <p className="text-sm font-medium text-muted lg:hidden">{greeting()}, {firstName}</p>
            <h1 className="font-display text-[26px] leading-tight font-bold">Your feed</h1>
          </div>
          <Segmented
            active={sort}
            items={[
              { value: "hot", label: "Hot", href: "/home?sort=hot", icon: Flame },
              { value: "new", label: "New", href: "/home?sort=new", icon: Sparkles },
              { value: "top", label: "Top", href: "/home?sort=top", icon: TrendingUp },
            ]}
          />
        </header>

        {announcement && <div className="xl:hidden"><AnnouncementStrip a={announcement} /></div>}

        <Link href="/submit" className="card card-hover flex items-center gap-3 !rounded-full p-2">
          <Avatar id={viewer.id} name={profile.full_name} src={profile.avatar_url} size={36} />
          <span className="flex-1 text-sm text-faint">Start a discussion…</span>
          <span className="flex items-center gap-1.5 rounded-full bg-[image:var(--grad-brand)] px-4 py-2 text-sm font-semibold text-white"><PenLine className="size-4" /> Post</span>
        </Link>

        {posts.length ? (
          <div className="space-y-2.5">
            {posts.map((p) => <PostCard key={p.id} post={p} viewerId={viewer.id} />)}
          </div>
        ) : clubIds.length ? (
          <EmptyState icon={Sparkles} title="It's quiet in here" description="None of your clubs have posts yet. Be the first to start a conversation!" action={<LinkButton href="/submit" variant="accent">Create the first post</LinkButton>} />
        ) : (
          <EmptyState icon={Compass} title="Your feed is waiting" description="Join clubs that match your interests and their discussions will show up here." action={<LinkButton href="/clubs" variant="accent">Explore clubs</LinkButton>} />
        )}
      </div>

      {/* Right rail */}
      <aside className="hidden space-y-3 xl:sticky xl:top-[92px] xl:block xl:self-start">
        {announcement && (
          <Link href={`/announcements#a-${announcement.id}`} className="tile-pop group relative block overflow-hidden p-5 transition-transform hover:-translate-y-0.5">
            <div className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.7)_0%,transparent_65%)] blur-xl" />
            <div className="relative flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-pop-ink px-2.5 py-1 text-[11px] font-bold text-pop"><Megaphone className="size-3.5" /> Announcement</span>
              <span className="text-[11px] font-bold opacity-60">{timeAgo(announcement.published_at)}</span>
            </div>
            <p className="relative mt-4 line-clamp-3 font-display text-[19px] leading-snug font-bold">{announcement.title}</p>
            <div className="relative mt-4 flex items-center justify-between">
              <span className="truncate text-xs font-semibold opacity-70">
                {announcement.author?.full_name ?? "Department"}{announcement.author?.admin_title ? ` · ${announcement.author.admin_title}` : ""}
              </span>
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-pop-ink text-pop transition-transform group-hover:rotate-45"><ArrowUpRight className="size-4" /></span>
            </div>
          </Link>
        )}

        <section className="card p-3">
          <div className="mb-1 flex items-center justify-between px-1.5">
            <h3 className="text-[13px] font-bold">Upcoming events</h3>
            <Link href="/events" className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-ink">Calendar <ArrowRight className="size-3" /></Link>
          </div>
          {events?.length ? (
            (events as EventRow[]).map((e) => <EventListItem key={e.id} event={e} />)
          ) : (
            <p className="px-1.5 py-3 text-sm text-muted">Nothing scheduled yet.</p>
          )}
        </section>

        {suggested.length > 0 && (
          <section className="card p-3">
            <div className="mb-1 flex items-center justify-between px-1.5">
              <h3 className="text-[13px] font-bold">Clubs to join</h3>
              <Link href="/clubs" className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-ink">All <ArrowRight className="size-3" /></Link>
            </div>
            <div className="space-y-0.5">
              {suggested.map((c) => (
                <div key={c.id} className="flex items-center gap-2.5 rounded-[16px] p-1.5 transition-colors hover:bg-surface-2">
                  <ClubIcon icon={c.icon} color={c.color} size={36} />
                  <Link href={`/c/${c.slug}`} className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-semibold hover:underline">{c.name}</span>
                    <span className="text-[11px] text-muted">{pluralize(c.member_count, "member")}</span>
                  </Link>
                  <JoinButton clubId={c.id} clubName={c.name} joined={false} />
                </div>
              ))}
            </div>
          </section>
        )}
      </aside>
    </div>
  );
}
