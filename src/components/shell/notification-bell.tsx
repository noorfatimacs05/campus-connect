"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell } from "@/components/ui/icons";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

/** Bell with a live unread count, powered by Supabase Realtime on the notifications table. */
export function NotificationBell({ userId, initialCount, className }: { userId: string; initialCount: number; className?: string }) {
  const [count, setCount] = useState(initialCount);
  const [lastInitial, setLastInitial] = useState(initialCount);
  const router = useRouter();

  // Re-sync when the server sends a fresh count (e.g. after marking notifications read).
  if (initialCount !== lastInitial) {
    setLastInitial(initialCount);
    setCount(initialCount);
  }

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`notifications:${userId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
        (payload) => {
          const n = payload.new as { title: string; body: string; link: string };
          setCount((c) => c + 1);
          toast(n.title, {
            description: n.body || undefined,
            action: { label: "View", onClick: () => router.push(n.link) },
          });
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, router]);

  return (
    <Link
      href="/notifications"
      aria-label={count ? `Notifications, ${count} unread` : "Notifications"}
      className={cn("relative grid size-10 place-items-center rounded-full text-ink-2 transition-colors hover:bg-surface-3 hover:text-ink", className)}
    >
      <Bell className="size-[19px]" />
      {count > 0 && (
        <span className="absolute top-1.5 right-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full border-2 border-surface bg-[image:var(--grad-brand)] px-1 text-[10px] font-bold text-white animate-pop">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  );
}
