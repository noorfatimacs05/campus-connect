"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { CalendarDays, Compass, House, Megaphone, ShieldCheck } from "@/components/ui/icons";

/** Filled glyph for the current page, bold otherwise. */
function withWeight(icon: ReactNode, active: boolean) {
  return isValidElement(icon) ? cloneElement(icon as ReactElement<{ weight?: string }>, { weight: active ? "fill" : "bold" }) : icon;
}

export function useIsActive(href: string, exact = false) {
  const pathname = usePathname();
  return exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");
}

export function NavLink({ href, icon, children, badge, exact }: { href: string; icon: ReactNode; children: ReactNode; badge?: number; exact?: boolean }) {
  const active = useIsActive(href, exact);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex h-10 items-center gap-3 rounded-full px-3.5 text-[14px] font-semibold transition-all duration-200 [&_svg]:size-[18px]",
        active ? "bg-surface text-ink ring-1 ring-line dark:bg-white/10" : "text-ink-2 hover:bg-surface-3 hover:text-ink",
      )}
    >
      <span className={cn("transition-colors", active ? "text-accent" : "text-muted group-hover:text-ink")}>{withWeight(icon, active)}</span>
      <span className="flex-1 truncate">{children}</span>
      {!!badge && (
        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[image:var(--grad-brand)] px-1.5 text-[11px] font-bold text-white">{badge > 99 ? "99+" : badge}</span>
      )}
    </Link>
  );
}

export function ClubNavLink({ href, children }: { href: string; children: ReactNode }) {
  const active = useIsActive(href);
  return (
    <Link
      href={href}
      className={cn(
        "flex h-10 items-center gap-2.5 rounded-full py-1 pr-3 pl-1.5 text-[13.5px] font-semibold transition-colors",
        active ? "bg-surface text-ink dark:bg-white/10" : "text-ink-2 hover:bg-surface-3 hover:text-ink",
      )}
    >
      {children}
    </Link>
  );
}

const TOP_ICONS = { home: House, clubs: Compass, announcements: Megaphone, events: CalendarDays, admin: ShieldCheck } as const;

/** Horizontal pill link for the desktop top bar. Renders its own icon in the text colour: solid when active, outline otherwise. */
export function TopNavLink({ href, icon, children, badge }: { href: string; icon: keyof typeof TOP_ICONS; children: ReactNode; badge?: number }) {
  const active = useIsActive(href);
  const Icon = TOP_ICONS[icon];
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative flex h-10 items-center gap-2 rounded-full pr-4 pl-3 text-[14px] font-semibold whitespace-nowrap transition-all duration-200",
        active ? "bg-ink text-bg" : "text-ink-2 hover:bg-surface-3 hover:text-ink",
      )}
    >
      <Icon weight={active ? "fill" : "regular"} className="size-[19px] [--icon-accent:currentColor] [--icon-knockout:var(--ink)]" />
      {children}
      {!!badge && (
        <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[image:var(--grad-brand)] px-1 text-[10.5px] font-bold text-white">{badge > 99 ? "99+" : badge}</span>
      )}
    </Link>
  );
}
