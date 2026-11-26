import Link from "next/link";
import { CalendarDays, ClipboardList, Crown, LayoutGrid, Megaphone, MessageCircle, Settings2, ShieldCheck, Users } from "@/components/ui/icons";
import { requireAdminPage } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { Segmented } from "@/components/ui/segmented";
import { EmptyState } from "@/components/ui/empty-state";
import { ClubIcon } from "@/components/ui/club-icon";
import { Avatar } from "@/components/ui/avatar";
import { LinkButton } from "@/components/ui/button";
import { RequestStatus } from "../clubs/requests/request-bits";
import { AssignModerator, RemoveModerator, RequestActions, RoleMenu } from "./admin-controls";
import { formatDate, pluralize, timeAgo } from "@/lib/utils";
import type { Club, ClubRequest, Profile } from "@/lib/types";

export const metadata = { title: "Admin console" };

type Tab = "requests" | "moderators" | "users" | "clubs";

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const { tab: rawTab } = await searchParams;
  const tab: Tab = (["requests", "moderators", "users", "clubs"] as Tab[]).includes(rawTab as Tab) ? (rawTab as Tab) : "requests";
  const viewer = await requireAdminPage();
  const supabase = await createClient();

  const [{ data: requests }, { data: clubs }, { data: users }, { data: mods }, { count: postCount }, { count: eventCount }] = await Promise.all([
    supabase.from("club_requests").select("*, requester:profiles!club_requests_requested_by_fkey(full_name, roll_number)").order("created_at", { ascending: false }),
    supabase.from("club_directory").select("*").order("name"),
    supabase.from("profiles").select("*").order("full_name"),
    supabase.from("club_members").select("club_id, user_id, profile:profiles(full_name, roll_number)").eq("is_moderator", true),
    supabase.from("posts").select("id", { count: "exact", head: true }),
    supabase.from("events").select("id", { count: "exact", head: true }).gte("starts_at", new Date().toISOString()).eq("status", "scheduled"),
  ]);

  const reqs = (requests ?? []) as ClubRequest[];
  const pending = reqs.filter((r) => r.status === "pending");
  const reviewed = reqs.filter((r) => r.status !== "pending").slice(0, 10);
  const clubList = (clubs ?? []) as Club[];
  const userList = (users ?? []) as Profile[];
  type Mod = { club_id: string; user_id: string; profile: { full_name: string; roll_number: string } };
  const modList = (mods ?? []) as unknown as Mod[];

  const stats = [
    { label: "Students", value: userList.length, icon: Users, tone: "lavender" },
    { label: "Clubs", value: clubList.length, icon: LayoutGrid, tone: "mint" },
    { label: "Pending requests", value: pending.length, icon: ClipboardList, tone: "yellow" },
    { label: "Posts", value: postCount ?? 0, icon: MessageCircle, tone: "sky" },
    { label: "Upcoming events", value: eventCount ?? 0, icon: CalendarDays, tone: "pink" },
  ];

  return (
    <>
      <PageHeader
        eyebrow={<span className="inline-flex items-center gap-1.5"><Crown className="size-4" /> {viewer.profile.admin_title} · Admin</span>}
        title="Admin console"
        description="Review club requests, appoint moderators and manage who holds admin access."
        actions={
          <>
            <LinkButton href="/announcements" variant="secondary"><Megaphone /> Announcements</LinkButton>
            <LinkButton href="/events" variant="secondary"><CalendarDays /> Events</LinkButton>
          </>
        }
      />

      <div className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map(({ label, value, icon: Icon, tone }) => {
          const pop = label === "Pending requests";
          return (
            <div key={label} className={pop ? "tile-pop flex flex-col p-5" : "card flex flex-col p-5"}>
              <span
                className="grid size-9 place-items-center rounded-full"
                style={pop ? { background: "var(--pop-ink)", color: "var(--pop)" } : { background: `var(--c-${tone})`, color: `var(--c-${tone}-fg)` }}
              >
                <Icon className="size-[18px]" />
              </span>
              <p className="mt-6 font-display text-[40px] leading-none font-extrabold tabular-nums">{value}</p>
              <p className={pop ? "mt-1.5 text-xs font-bold opacity-70" : "mt-1.5 text-xs font-semibold text-muted"}>{label}</p>
            </div>
          );
        })}
      </div>

      <Segmented
        className="mb-3"
        active={tab}
        items={[
          { value: "requests", label: "Club requests", href: "/admin?tab=requests", icon: ClipboardList, count: pending.length },
          { value: "moderators", label: "Moderators", href: "/admin?tab=moderators", icon: ShieldCheck, count: modList.length },
          { value: "users", label: "Users & roles", href: "/admin?tab=users", icon: Users },
          { value: "clubs", label: "Clubs", href: "/admin?tab=clubs", icon: LayoutGrid },
        ]}
      />

      {tab === "requests" && (
        <div className="space-y-3">
          {pending.length ? (
            <div className="space-y-3">
              {pending.map((r) => (
                <article key={r.id} className="card flex flex-col gap-4 p-5 lg:flex-row lg:items-start">
                  <ClubIcon icon={r.icon} color={r.color} size={48} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-bold">{r.name}</h3>
                      <RequestStatus status={r.status} />
                    </div>
                    <p className="mt-1 text-sm text-ink-2">{r.description}</p>
                    <div className="mt-3 rounded-[18px] bg-surface-2 p-3.5 text-sm ring-1 ring-line ring-inset">
                      <p className="mb-1 text-[11px] font-semibold tracking-wider text-faint uppercase">Why it should exist</p>
                      <p className="text-ink-2">{r.reason}</p>
                    </div>
                    <p className="mt-3 text-xs text-muted">Requested by <span className="font-semibold text-ink-2">{r.requester?.full_name}</span> ({r.requester?.roll_number}) · {timeAgo(r.created_at)}</p>
                  </div>
                  <RequestActions id={r.id} name={r.name} />
                </article>
              ))}
            </div>
          ) : (
            <EmptyState icon={ClipboardList} title="No pending requests" description="New club proposals from students will appear here for review." />
          )}

          {reviewed.length > 0 && (
            <section>
              <h2 className="mb-3 text-[11px] font-semibold tracking-wider text-faint uppercase">Recently reviewed</h2>
              <ul className="card divide-y divide-line">
                {reviewed.map((r) => (
                  <li key={r.id} className="flex items-center gap-3 p-3.5">
                    <ClubIcon icon={r.icon} color={r.color} size={32} />
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold">{r.name} <span className="font-normal text-muted">· {r.requester?.full_name}</span></span>
                    <RequestStatus status={r.status} />
                    <span className="hidden text-xs text-faint sm:block">{r.reviewed_at && timeAgo(r.reviewed_at)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {tab === "moderators" && (
        <div className="space-y-3">
          <section className="card relative z-20 p-5">
            <h2 className="font-display text-lg font-bold">Assign a moderator</h2>
            <p className="mt-1 mb-4 text-sm text-muted">Moderators can pin, lock and remove posts and comments — only in the club you assign.</p>
            <AssignModerator clubs={clubList.map((c) => ({ id: c.id, name: c.name }))} users={userList.map((u) => ({ id: u.id, full_name: u.full_name, roll_number: u.roll_number }))} />
          </section>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {clubList.map((c) => {
              const clubMods = modList.filter((m) => m.club_id === c.id);
              return (
                <div key={c.id} className="card p-4">
                  <div className="flex items-center gap-3">
                    <ClubIcon icon={c.icon} color={c.color} size={36} />
                    <Link href={`/c/${c.slug}`} className="flex-1 truncate font-semibold hover:underline">{c.name}</Link>
                    <span className="text-xs text-muted">{pluralize(clubMods.length, "mod")}</span>
                  </div>
                  {clubMods.length ? (
                    <ul className="mt-3 space-y-1">
                      {clubMods.map((m) => (
                        <li key={m.user_id} className="flex items-center gap-2.5 rounded-full bg-surface-2 p-1.5 pr-3 text-sm ring-1 ring-line ring-inset">
                          <Avatar id={m.user_id} name={m.profile.full_name} size={26} />
                          <span className="flex-1 truncate font-medium">{m.profile.full_name} <span className="text-muted">· {m.profile.roll_number}</span></span>
                          <RemoveModerator clubId={c.id} userId={m.user_id} name={m.profile.full_name} clubName={c.name} />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 rounded-xl border border-dashed border-line-strong p-2.5 text-center text-xs text-muted">No moderators yet</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "users" && (
        <section className="card overflow-hidden">
          <div className="border-b border-line p-4 text-sm text-muted">
            <span className="font-semibold text-ink">HOD, Head CR and Head GR</span> share the same admin access. Use the role menu to grant or revoke it.
          </div>
          <ul className="divide-y divide-line">
            {userList.map((u) => (
              <li key={u.id} className="flex items-center gap-3 p-3.5">
                <Avatar id={u.id} name={u.full_name} src={u.avatar_url} size={36} />
                <Link href={`/u/${u.id}`} className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold hover:underline">{u.full_name}{u.id === viewer.id && <span className="font-normal text-muted"> (you)</span>}</span>
                  <span className="block text-xs text-muted">{u.roll_number} · joined {formatDate(u.created_at)}</span>
                </Link>
                <RoleMenu userId={u.id} name={u.full_name} role={u.role} title={u.admin_title} isSelf={u.id === viewer.id} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {tab === "clubs" && (
        <ul className="card divide-y divide-line overflow-hidden">
          {clubList.map((c) => (
            <li key={c.id} className="flex items-center gap-3 p-3.5">
              <ClubIcon icon={c.icon} color={c.color} size={40} />
              <div className="min-w-0 flex-1">
                <Link href={`/c/${c.slug}`} className="block truncate font-semibold hover:underline">{c.name}</Link>
                <p className="text-xs text-muted">{pluralize(c.member_count, "member")} · {pluralize(c.post_count, "post")} · created {formatDate(c.created_at)}</p>
              </div>
              <LinkButton href={`/admin/clubs/${c.id}`} size="sm" variant="secondary"><Settings2 /> Manage</LinkButton>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
