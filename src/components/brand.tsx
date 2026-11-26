import Link from "next/link";
import { cn } from "@/lib/utils";

/** Each pastel dot is a club; together they form a C around you (the white center dot). */
const NODES = [
  { cx: 33.19, cy: 14.81, fill: "#ff8fbc" },
  { cx: 19.03, cy: 11.99, fill: "#f5cf5c" },
  { cx: 11, cy: 24, fill: "#b3aaff" },
  { cx: 19.03, cy: 36.01, fill: "#80bfff" },
  { cx: 33.19, cy: 33.19, fill: "#6ee2a5" },
];

/** Campus Connect constellation mark. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("size-[34px] shrink-0", className)} aria-hidden>
      <rect width="48" height="48" rx="14" className="fill-[#111114] dark:fill-[#212128]" />
      <path
        d="M33.19 14.81A13 13 0 1 0 33.19 33.19"
        fill="none"
        stroke="#ffffff"
        strokeOpacity=".35"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {NODES.map((n) => (
        <circle key={n.fill} cx={n.cx} cy={n.cy} r="3.6" fill={n.fill} />
      ))}
      <circle cx="27" cy="24" r="2.6" fill="#ffffff" />
    </svg>
  );
}

export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Campus Connect"
      className={cn("inline-flex items-center gap-2.5 font-display text-[17px] font-bold tracking-tight", className)}
    >
      <LogoMark />
      {!compact && (
        <span>
          Campus <span className="text-[#2f6bff] dark:text-[#6fa8ff]">Connect</span>
        </span>
      )}
    </Link>
  );
}
