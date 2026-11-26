import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** All dates are shown in the department's local time so server and browser agree. */
export const TIME_ZONE = "Asia/Karachi";
const TZ_OFFSET = "+05:00";

const fmt = (opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, ...opts });

export const formatDate = (iso: string) =>
  fmt({ weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
export const formatTime = (iso: string) =>
  fmt({ hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(iso)).toUpperCase();
export const formatDateTime = (iso: string) => `${formatDate(iso)} · ${formatTime(iso)}`;
export const formatDay = (iso: string) => fmt({ day: "2-digit" }).format(new Date(iso));
export const formatMonthShort = (iso: string) => fmt({ month: "short" }).format(new Date(iso)).toUpperCase();
export const formatWeekday = (iso: string) => fmt({ weekday: "long" }).format(new Date(iso));

/** YYYY-MM-DD of an instant in department time. */
export function localDateKey(iso: string | Date) {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  const parts = fmt({ year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Value for an <input type="datetime-local"> from an ISO instant. */
export function toLocalInput(iso: string) {
  const d = new Date(iso);
  const parts = fmt({ year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

/** Interpret a datetime-local value as department time and return an ISO instant. */
export function fromLocalInput(value: string) {
  return new Date(`${value}:00${TZ_OFFSET}`).toISOString();
}

export function timeAgo(iso: string) {
  const seconds = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 45) return "just now";
  const units: [number, string][] = [
    [60, "m"],
    [60, "h"],
    [24, "d"],
    [7, "w"],
  ];
  let value = seconds / 60;
  let label = "m";
  for (let i = 0; i < units.length; i++) {
    label = units[i][1];
    const next = units[i + 1];
    if (!next || value < next[0]) break;
    value /= next[0];
  }
  if (label === "w" && value >= 5) return formatDate(iso);
  return `${Math.max(1, Math.floor(value))}${label} ago`;
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

/** Stable pleasant hue per user id for avatar backgrounds. */
export function hueFromId(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 360;
  return h;
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function pluralize(n: number, word: string, plural = word + "s") {
  return `${n.toLocaleString()} ${n === 1 ? word : plural}`;
}
