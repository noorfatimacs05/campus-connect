"use client";

import Link from "next/link";
import { CalendarDays, Compass, House, Megaphone, Plus } from "@/components/ui/icons";
import { useIsActive } from "./nav-link";
import { cn } from "@/lib/utils";

function Tab({ href, label, icon: Icon }: { href: string; label: string; icon: typeof House }) {
  const active = useIsActive(href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-full transition-all duration-200",
        active ? "bg-surface text-ink ring-1 ring-line dark:bg-white/12" : "text-muted",
      )}
    >
      <Icon className="size-[20px]" weight={active ? "fill" : "bold"} />
      <span className="text-[10px] font-bold">{label}</span>
    </Link>
  );
}

/** Floating glass dock for phones, with a centred create button. */
export function MobileNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(12px,env(safe-area-inset-bottom))] lg:hidden" aria-label="Primary">
      <div className="glass-strong mx-auto flex max-w-md items-center gap-1 rounded-full p-1.5">
        <Tab href="/home" label="Home" icon={House} />
        <Tab href="/clubs" label="Clubs" icon={Compass} />
        <Link
          href="/submit"
          aria-label="Create post"
          className="tile-brand grid size-12 shrink-0 place-items-center !rounded-full transition-transform active:scale-90"
        >
          <Plus className="size-6" strokeWidth={2.5} />
        </Link>
        <Tab href="/events" label="Events" icon={CalendarDays} />
        <Tab href="/announcements" label="News" icon={Megaphone} />
      </div>
    </nav>
  );
}
