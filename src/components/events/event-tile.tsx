import Link from "next/link";
import { Clock, MapPin } from "@/components/ui/icons";
import { cn, formatDay, formatMonthShort, formatTime } from "@/lib/utils";
import type { EventRow } from "@/lib/types";

export const CATEGORY_TONE: Record<string, string> = {
  general: "lavender",
  academic: "sky",
  technical: "mint",
  social: "pink",
  career: "yellow",
};

/** Calendar-page style date block ("04 / DEC"). */
export function DateBlock({ iso, color = "lavender", size = "md", muted }: { iso: string; color?: string; size?: "sm" | "md"; muted?: boolean }) {
  return (
    <span
      className={cn("flex shrink-0 flex-col items-center justify-center rounded-2xl leading-none", size === "sm" ? "size-12" : "size-14", muted && "grayscale opacity-60")}
      style={{ background: `var(--c-${color})`, color: `var(--c-${color}-fg)` }}
    >
      <span className={cn("font-display font-bold", size === "sm" ? "text-lg" : "text-[22px]")}>{formatDay(iso)}</span>
      <span className="mt-0.5 text-[10px] font-bold tracking-wider">{formatMonthShort(iso)}</span>
    </span>
  );
}

export function EventListItem({ event }: { event: EventRow }) {
  const cancelled = event.status === "cancelled";
  return (
    <Link href={`/events?e=${event.id}`} className="group flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-surface-2">
      <DateBlock iso={event.starts_at} color={CATEGORY_TONE[event.category]} size="sm" muted={cancelled} />
      <span className="min-w-0 flex-1">
        <span className={cn("block truncate text-sm font-semibold group-hover:text-accent-ink", cancelled && "text-muted line-through")}>{event.title}</span>
        <span className="mt-0.5 flex items-center gap-2 text-xs text-muted">
          <span className="flex items-center gap-1"><Clock className="size-3" />{formatTime(event.starts_at)}</span>
          <span className="flex min-w-0 items-center gap-1"><MapPin className="size-3 shrink-0" /><span className="truncate">{event.venue}</span></span>
        </span>
      </span>
    </Link>
  );
}
