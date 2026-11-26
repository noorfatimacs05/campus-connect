import Link from "next/link";
import type { LucideIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

/** Link-based segmented control: state lives in the URL so it's shareable and back-button friendly. */
export function Segmented({ items, active, className }: {
  items: { value: string; label: string; href: string; icon?: LucideIcon; count?: number }[];
  active: string;
  className?: string;
}) {
  return (
    <div className={cn("scrollbar-none inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-surface-3 p-1 ring-1 ring-line ring-inset", className)}>
      {items.map(({ value, label, href, icon: Icon, count }) => (
        <Link
          key={value}
          href={href}
          scroll={false}
          aria-current={active === value ? "page" : undefined}
          className={cn(
            "flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-bold whitespace-nowrap transition-all duration-200",
            active === value ? "bg-surface text-ink ring-1 ring-line dark:bg-white/12" : "text-muted hover:text-ink",
          )}
        >
          {Icon && <Icon className="size-3.5" />}
          {label}
          {count !== undefined && <span className={cn("tabular-nums", active === value ? "text-accent-ink" : "text-faint")}>{count}</span>}
        </Link>
      ))}
    </div>
  );
}
