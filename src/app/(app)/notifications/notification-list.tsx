"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { CalendarDays, CheckCheck, ClipboardList, CornerDownRight, Megaphone, MessageCircle, ShieldCheck, Trash2 } from "@/components/ui/icons";
import { clearNotifications, markNotificationsRead } from "@/app/actions/department";
import { Button } from "@/components/ui/button";
import { cn, localDateKey, timeAgo } from "@/lib/utils";
import type { Notification } from "@/lib/types";

const KIND = {
  comment: { icon: MessageCircle, tone: "lavender" },
  reply: { icon: CornerDownRight, tone: "sky" },
  request: { icon: ClipboardList, tone: "mint" },
  moderator: { icon: ShieldCheck, tone: "yellow" },
  announcement: { icon: Megaphone, tone: "pink" },
  event: { icon: CalendarDays, tone: "peach" },
} as const;

export function NotificationList({ items }: { items: Notification[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const unread = items.filter((n) => !n.is_read).length;

  const run = (fn: () => Promise<{ ok: boolean; message?: string; error?: string }>) =>
    start(async () => {
      const r = await fn();
      if (r.ok) {
        if (r.message) toast.success(r.message);
        router.refresh();
      } else toast.error(r.error);
    });

  const today = localDateKey(new Date());
  const groups = [
    { label: "Today", list: items.filter((n) => localDateKey(n.created_at) === today) },
    { label: "Earlier", list: items.filter((n) => localDateKey(n.created_at) !== today) },
  ].filter((g) => g.list.length);

  return (
    <>
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm font-semibold text-muted">{unread ? `${unread} unread` : "No unread notifications"}</p>
        <div className="flex gap-1.5">
          <Button size="sm" variant="secondary" disabled={!unread || pending} onClick={() => run(() => markNotificationsRead())}><CheckCheck /> Mark all read</Button>
          <Button size="sm" variant="ghost" disabled={pending} onClick={() => run(clearNotifications)}><Trash2 /> Clear</Button>
        </div>
      </div>
      <div className="space-y-4">
        {groups.map(({ label, list }) => (
          <section key={label}>
            <h2 className="label-eyebrow mb-2 px-1">{label}</h2>
            <ul className="space-y-2">
              {list.map((n) => {
                const { icon: Icon, tone } = KIND[n.kind] ?? KIND.comment;
                return (
                  <li key={n.id} className="animate-fade-up">
                    <Link
                      href={n.link}
                      onClick={() => !n.is_read && void markNotificationsRead([n.id])}
                      className={cn("card card-hover flex items-center gap-3.5 p-3.5 pr-4", !n.is_read && "bg-glass-strong")}
                    >
                      <span className="grid size-11 shrink-0 place-items-center rounded-full" style={{ background: `var(--c-${tone})`, color: `var(--c-${tone}-fg)` }}>
                        <Icon className="size-[18px]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={cn("block text-sm", n.is_read ? "font-medium text-ink-2" : "font-bold text-ink")}>{n.title}</span>
                        {n.body && <span className="mt-0.5 line-clamp-2 block text-[13px] text-muted">{n.body}</span>}
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-1.5">
                        <span className="text-[11px] font-semibold text-faint">{timeAgo(n.created_at)}</span>
                        {!n.is_read && <span className="size-2.5 rounded-full bg-[image:var(--grad-brand)]" aria-label="Unread" />}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
