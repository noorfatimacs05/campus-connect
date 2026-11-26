import { BellRing } from "@/components/ui/icons";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { NotificationList } from "./notification-list";
import type { Notification } from "@/lib/types";

export const metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const viewer = await requireViewer();
  const supabase = await createClient();
  const { data } = await supabase.from("notifications").select("*").eq("user_id", viewer.id).order("created_at", { ascending: false }).limit(100);
  const items = (data ?? []) as Notification[];

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Notifications" description="Replies, club decisions, moderator roles, announcements and events." />
      {items.length ? (
        <NotificationList items={items} />
      ) : (
        <EmptyState icon={BellRing} title="You're all caught up" description="When someone replies to you or the department posts something new, it'll show up here." />
      )}
    </div>
  );
}
