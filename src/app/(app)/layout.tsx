import { Suspense } from "react";
import { Plus } from "@/components/ui/icons";
import { requireViewer } from "@/lib/auth";
import { getUnreadCount } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { Logo } from "@/components/brand";
import { LinkButton } from "@/components/ui/button";
import { TopNavLink } from "@/components/shell/nav-link";
import { NotificationBell } from "@/components/shell/notification-bell";
import { UserMenu } from "@/components/shell/user-menu";
import { MobileNav } from "@/components/shell/mobile-nav";
import { SearchBox } from "@/components/shell/search-box";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const viewer = await requireViewer();
  const supabase = await createClient();
  const [unread, { count: pendingRequests }] = await Promise.all([
    getUnreadCount(viewer),
    viewer.isAdmin
      ? supabase.from("club_requests").select("id", { count: "exact", head: true }).eq("status", "pending")
      : Promise.resolve({ count: 0 }),
  ]);

  const { profile } = viewer;
  const subtitle = profile.admin_title ? `${profile.admin_title} · Admin` : profile.roll_number;

  return (
    <div className="min-h-dvh overflow-x-clip">
      <header className="sticky top-0 z-30 px-3 pt-3">
        <div className="glass-strong mx-auto flex h-[64px] max-w-[1320px] items-center gap-2 rounded-full pr-2 pl-3 sm:pl-5">
          <Logo className="hidden lg:flex" />
          <Logo compact className="lg:hidden" />
          <nav className="ml-4 hidden items-center gap-0.5 lg:flex" aria-label="Primary">
            <TopNavLink href="/home" icon="home">Home</TopNavLink>
            <TopNavLink href="/clubs" icon="clubs">Clubs</TopNavLink>
            <TopNavLink href="/announcements" icon="announcements">Announcements</TopNavLink>
            <TopNavLink href="/events" icon="events">Events</TopNavLink>
            {viewer.isAdmin && <TopNavLink href="/admin" icon="admin" badge={pendingRequests ?? 0}>Admin</TopNavLink>}
          </nav>
          <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-1.5">
            <Suspense fallback={<div className="h-11 flex-1" />}>
              <SearchBox className="min-w-0 flex-1 lg:max-w-[260px] xl:max-w-[320px]" />
            </Suspense>
            <LinkButton href="/submit" variant="accent" className="hidden sm:inline-flex" aria-label="Create post">
              <Plus /> <span className="lg:hidden xl:inline">Create</span>
            </LinkButton>
            <NotificationBell userId={viewer.id} initialCount={unread} />
            <UserMenu id={viewer.id} name={profile.full_name} avatar={profile.avatar_url} subtitle={subtitle} isAdmin={viewer.isAdmin} compact />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1320px] px-3 pt-4 pb-32 lg:pb-8">{children}</main>

      <MobileNav />
    </div>
  );
}
