import type { ReactNode } from "react";

/**
 * Campus Connect icon set, drawn in-house on a 24px grid.
 *
 * Every glyph has three layers:
 *  - `line`: the outline, stroked in currentColor with round caps/joins.
 *  - `pop`:  one small solid accent (the door, the chat dots, the calendar band)
 *            painted with the brand gradient. It's the signature of the set.
 *  - `tint`: an optional soft area fill (gradient at low opacity) for body shapes.
 *  - `knock`: for the solid weight, a detail cut out in `--icon-knockout` so it stays legible.
 *
 * Inside coloured surfaces the accent falls back to currentColor via `--icon-accent`.
 */
export type IconDef = {
  line: ReactNode;
  pop?: ReactNode;
  tint?: ReactNode;
  /** Detail cut out of the solid ("fill") version, painted in the surface colour behind the icon. */
  knock?: ReactNode;
};

const bellBody = "M6 16.5V11a6 6 0 0 1 12 0v5.5l1.6 2H4.4z";
const calendarFrame = (
  <>
    <rect x="3.5" y="5" width="17" height="15.5" rx="3.2" />
    <path d="M8 3v3.5M16 3v3.5" />
  </>
);
const calendarBand = <path d="M3.5 8.2A3.2 3.2 0 0 1 6.7 5h10.6a3.2 3.2 0 0 1 3.2 3.2V10h-17z" />;
const pinHead = "M9 3.8h6l-1 5.2 3.2 3.1v1.6H6.8v-1.6L10 9z";
const pinTop = <path d="M9 3.8h6l-1 5.2h-4z" />;
const eye = "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z";
const person = (
  <>
    <circle cx="12" cy="8.3" r="3.8" />
    <path d="M4.5 20.2a7.5 7.5 0 0 1 15 0" />
  </>
);
const fatArrowUp = "M12 3.8 4.3 12.2h4.6v7.6h6.2v-7.6h4.6z";
const fatArrowDown = "M12 20.2 4.3 11.8h4.6V4.2h6.2v7.6h4.6z";
const image = (
  <>
    <rect x="3.5" y="4.5" width="17" height="15" rx="3.2" />
    <path d="m3.8 16.5 4.7-4.7 4 4 2.6-2.6 5.2 5.2" />
  </>
);
const calendarDots = (
  <>
    <rect x="13.4" y="13" width="3.6" height="3.6" rx="1.1" />
  </>
);

export const CUSTOM_ICONS: Record<string, IconDef> = {
  // Navigation
  House: {
    line: <path d="M4 10.4 12 4l8 6.4v8.4a1.7 1.7 0 0 1-1.7 1.7H5.7A1.7 1.7 0 0 1 4 18.8z" />,
    pop: <rect x="9.6" y="13.2" width="4.8" height="7.3" rx="1.6" />,
    knock: <rect x="9.9" y="13.6" width="4.2" height="6.9" rx="1.4" />,
  },
  Compass: {
    line: <circle cx="12" cy="12" r="8.6" />,
    pop: <path d="M15.4 8.6 13.3 13.3 8.6 15.4 10.7 10.7z" />,
    knock: <path d="M15.4 8.6 13.3 13.3 8.6 15.4 10.7 10.7z" />,
  },
  Megaphone: {
    line: (
      <>
        <path d="M4 10.2v3.6a1.2 1.2 0 0 0 1.2 1.2h2.3l7 4V5l-7 4H5.2A1.2 1.2 0 0 0 4 10.2z" />
        <path d="m7.6 15 1.3 4.5" />
      </>
    ),
    pop: <path d="M17.2 8.6a4 4 0 0 1 0 6.8z" />,
  },
  CalendarDays: {
    line: calendarFrame,
    pop: <>{calendarBand}{calendarDots}</>,
    knock: (
      <>
        <rect x="6.6" y="12.4" width="3.2" height="3" rx="1" />
        <rect x="10.4" y="12.4" width="3.2" height="3" rx="1" />
        <rect x="14.2" y="12.4" width="3.2" height="3" rx="1" />
        <rect x="6.6" y="16" width="3.2" height="2.6" rx="1" />
        <rect x="10.4" y="16" width="3.2" height="2.6" rx="1" />
      </>
    ),
  },
  CalendarClock: { line: calendarFrame, pop: <>{calendarBand}{calendarDots}</> },
  CalendarPlus: { line: <>{calendarFrame}<path d="M12 12.5v5M9.5 15h5" /></>, pop: calendarBand },
  ShieldCheck: {
    line: (
      <>
        <path d="M12 3.4 19.2 6v5.6c0 4.4-3.1 7.9-7.2 9.1-4.1-1.2-7.2-4.7-7.2-9.1V6z" />
        <path d="m9 12.2 2.1 2.1 4-4.1" />
      </>
    ),
    tint: <path d="M12 3.4 19.2 6v5.6c0 4.4-3.1 7.9-7.2 9.1-4.1-1.2-7.2-4.7-7.2-9.1V6z" />,
    knock: <path d="m9 12.2 2.1 2.1 4-4.1" fill="none" strokeWidth="2.2" />,
  },
  Shield: {
    line: <path d="M12 3.4 19.2 6v5.6c0 4.4-3.1 7.9-7.2 9.1-4.1-1.2-7.2-4.7-7.2-9.1V6z" />,
    pop: <path d="M12 3.4V20.7c-4.1-1.2-7.2-4.7-7.2-9.1V6z" />,
  },

  // Notifications & saving
  Bell: { line: <path d={bellBody} />, pop: <circle cx="12" cy="20.2" r="2" /> },
  BellRing: {
    line: (
      <>
        <path d={bellBody} />
        <path d="M3 8.5a8 8 0 0 1 2.4-4M21 8.5a8 8 0 0 0-2.4-4" />
      </>
    ),
    pop: <circle cx="12" cy="20.2" r="2" />,
  },
  Bookmark: {
    line: <path d="M6.5 5.2a1.4 1.4 0 0 1 1.4-1.4h8.2a1.4 1.4 0 0 1 1.4 1.4v15.3L12 16.6l-5.5 3.9z" />,
    pop: <path d="M6.5 5.2a1.4 1.4 0 0 1 1.4-1.4h8.2a1.4 1.4 0 0 1 1.4 1.4V9h-11z" />,
  },
  MessageCircle: {
    line: <path d="M20.3 11.6a8.3 8.3 0 0 1-12 7.4L3.8 20.3l1.4-4.3a8.3 8.3 0 1 1 15.1-4.4z" />,
    pop: (
      <>
        <circle cx="8.4" cy="11.6" r="1.35" />
        <circle cx="12.1" cy="11.6" r="1.35" />
        <circle cx="15.8" cy="11.6" r="1.35" />
      </>
    ),
  },
  MailCheck: {
    line: (
      <>
        <rect x="3.3" y="5.3" width="17.4" height="13.4" rx="2.8" />
        <path d="m4 7.3 8 6 8-6" />
      </>
    ),
    pop: <circle cx="18.6" cy="17.8" r="3.2" />,
  },

  // Search & media
  Search: {
    line: (
      <>
        <circle cx="11" cy="11" r="6.6" />
        <path d="m20.2 20.2-4.4-4.4" />
      </>
    ),
    tint: <circle cx="11" cy="11" r="6.6" />,
  },
  ImagePlus: { line: image, pop: <circle cx="15.6" cy="9.1" r="2.1" /> },
  ImageIcon: { line: image, pop: <circle cx="15.6" cy="9.1" r="2.1" /> },
  Paperclip: {
    line: <path d="M15.6 7.4 9.2 13.8a2 2 0 0 0 2.9 2.9l6.9-6.9a4.1 4.1 0 0 0-5.8-5.8l-6.9 6.9a6.1 6.1 0 0 0 8.6 8.6l4.5-4.5" />,
    pop: <circle cx="19.4" cy="15.4" r="1.6" />,
  },
  Link2: {
    line: (
      <>
        <path d="M10.2 13.8a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
        <path d="M13.8 10.2a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
      </>
    ),
    pop: <circle cx="12" cy="12" r="1.7" />,
  },
  FileText: {
    line: (
      <>
        <path d="M14 3.5H7.6A1.6 1.6 0 0 0 6 5.1v13.8a1.6 1.6 0 0 0 1.6 1.6h8.8a1.6 1.6 0 0 0 1.6-1.6V7.5z" />
        <path d="M9 12.6h6M9 16h3.8" />
      </>
    ),
    pop: <path d="M14 3.5 18 7.5h-2.6A1.4 1.4 0 0 1 14 6.1z" />,
  },
  Download: { line: <path d="M12 4v10.5M7.5 10.2 12 14.7l4.5-4.5M5 19.6h14" /> },
  ExternalLink: {
    line: <path d="M14 4h6v6M20 4l-8.4 8.4M18 14v4.4a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 18.4V7.6A1.6 1.6 0 0 1 5.6 6H10" />,
  },
  Maximize2: { line: <path d="M14.5 4H20v5.5M20 4l-6 6M9.5 20H4v-5.5M4 20l6-6" /> },

  // Time & place
  Clock: {
    line: (
      <>
        <circle cx="12" cy="12" r="8.6" />
        <path d="M12 7.4V12l3.1 2" />
      </>
    ),
    pop: <path d="M12 3.4a8.6 8.6 0 0 1 8.6 8.6H12z" opacity=".9" />,
  },
  Clock3: {
    line: (
      <>
        <circle cx="12" cy="12" r="8.6" />
        <path d="M12 7.4V12l3.1 2" />
      </>
    ),
    pop: <path d="M12 3.4a8.6 8.6 0 0 1 8.6 8.6H12z" opacity=".9" />,
  },
  MapPin: {
    line: <path d="M12 21s-6.6-5.8-6.6-11.1a6.6 6.6 0 0 1 13.2 0C18.6 15.2 12 21 12 21z" />,
    pop: <circle cx="12" cy="9.9" r="2.6" />,
  },

  // Moderation
  Pin: { line: <><path d={pinHead} /><path d="M12 13.8v6.4" /></>, pop: pinTop },
  PinOff: { line: <><path d={pinHead} /><path d="M12 13.8v6.4M4 4l16 16" /></>, pop: pinTop },
  Lock: {
    line: (
      <>
        <rect x="5" y="10.4" width="14" height="10.1" rx="2.6" />
        <path d="M8 10.4V8a4 4 0 0 1 8 0v2.4" />
      </>
    ),
    pop: <circle cx="12" cy="15.4" r="1.8" />,
  },
  LockOpen: {
    line: (
      <>
        <rect x="5" y="10.4" width="14" height="10.1" rx="2.6" />
        <path d="M8 10.4V8a4 4 0 0 1 7.7-1.6" />
      </>
    ),
    pop: <circle cx="12" cy="15.4" r="1.8" />,
  },
  Trash2: {
    line: <path d="M4.5 7h15M9.5 7V5.2A1.2 1.2 0 0 1 10.7 4h2.6a1.2 1.2 0 0 1 1.2 1.2V7M6.5 7l.8 12a1.6 1.6 0 0 0 1.6 1.5h6.2a1.6 1.6 0 0 0 1.6-1.5l.8-12M10.4 11v5.6M13.6 11v5.6" />,
    tint: <path d="M6.5 7h11l-.8 12a1.6 1.6 0 0 1-1.6 1.5H8.9A1.6 1.6 0 0 1 7.3 19z" />,
  },
  Ban: { line: <><circle cx="12" cy="12" r="8.6" /><path d="m6 6 12 12" /></>, tint: <circle cx="12" cy="12" r="8.6" /> },
  Pencil: {
    line: <path d="M16.4 4.6a2.2 2.2 0 0 1 3.1 3.1L8 19.2l-4.1 1 1-4.1z" />,
    pop: <path d="M16.4 4.6a2.2 2.2 0 0 1 3.1 3.1l-1.6 1.6-3.1-3.1z" />,
  },
  PenLine: {
    line: <path d="M14.4 4.6a2.2 2.2 0 0 1 3.1 3.1L7 18.2l-4 1 1-4zM13 20.2h8" />,
    pop: <path d="M14.4 4.6a2.2 2.2 0 0 1 3.1 3.1l-1.6 1.6-3.1-3.1z" />,
  },
  Crown: {
    line: <path d="M4 8.2 8 12l4-6 4 6 4-3.8-1.6 10.3H5.6z" />,
    pop: <path d="M5.9 16.4h12.2l-.4 2.1H6.2z" />,
  },
  ClipboardList: {
    line: (
      <>
        <rect x="5" y="4.6" width="14" height="16" rx="2.4" />
        <path d="M9 11h6M9 14.5h6M9 18h3.5" />
      </>
    ),
    pop: <rect x="8.4" y="3" width="7.2" height="3.6" rx="1.3" />,
  },
  UserMinus: { line: <><circle cx="10" cy="8.3" r="3.8" /><path d="M3 20.2a7 7 0 0 1 12.5-4.3M16 18h5.5" /></>, pop: <circle cx="10" cy="8.3" r="1.6" /> },

  // People
  UserRound: { line: person, tint: <path d="M4.5 20.2a7.5 7.5 0 0 1 15 0z" /> },
  Users: {
    line: (
      <>
        <circle cx="9" cy="8.6" r="3.4" />
        <path d="M2.8 19.8a6.2 6.2 0 0 1 12.4 0" />
        <path d="M15.8 5.6a3 3 0 0 1 0 6M17.6 14.2a5.4 5.4 0 0 1 3.6 5.1" />
      </>
    ),
    pop: <circle cx="9" cy="8.6" r="1.5" />,
  },
  LogOut: {
    line: <path d="M14 4h4.4A1.6 1.6 0 0 1 20 5.6v12.8a1.6 1.6 0 0 1-1.6 1.6H14M9.6 8 5.6 12l4 4M5.6 12h9" />,
    tint: <path d="M14 4h4.4A1.6 1.6 0 0 1 20 5.6v12.8a1.6 1.6 0 0 1-1.6 1.6H14z" />,
  },

  // Feed
  Sparkles: {
    line: <path d="m11 3.6 1.9 5.2 5.2 1.9-5.2 1.9L11 17.8l-1.9-5.2-5.2-1.9 5.2-1.9z" />,
    pop: <path d="m18.4 14.6.9 1.9 1.9.9-1.9.9-.9 1.9-.9-1.9-1.9-.9 1.9-.9z" />,
  },
  Flame: {
    line: <path d="M12 21a6.6 6.6 0 0 0 6.6-6.6c0-4.1-3.6-6.1-4.6-10.2-2 1.5-3.6 3.6-3.6 6.6-1-.8-1.7-1.8-2-3-1.5 1.7-3 4.1-3 6.6A6.6 6.6 0 0 0 12 21z" />,
    pop: <path d="M12 21a3 3 0 0 0 3-3c0-2-1.5-3-2-4.6-1.5 1-4 2.6-4 4.6a3 3 0 0 0 3 3z" />,
  },
  TrendingUp: {
    line: <path d="m3.5 16.5 6-6 4 4 7-7M15 7.5h5.5V13" />,
    tint: <path d="m3.5 16.5 6-6 4 4 7-7V20h-17z" />,
  },
  ArrowBigUp: { line: <path d={fatArrowUp} /> },
  ArrowBigDown: { line: <path d={fatArrowDown} /> },
  Eye: { line: <path d={eye} />, pop: <circle cx="12" cy="12" r="3" /> },
  EyeOff: { line: <><path d={eye} /><path d="m4 4 16 16" /></>, pop: <circle cx="12" cy="12" r="3" /> },
  LayoutGrid: {
    line: (
      <>
        <rect x="4" y="4" width="6.6" height="6.6" rx="2" />
        <rect x="13.4" y="4" width="6.6" height="6.6" rx="2" />
        <rect x="4" y="13.4" width="6.6" height="6.6" rx="2" />
        <rect x="13.4" y="13.4" width="6.6" height="6.6" rx="2" />
      </>
    ),
    pop: <rect x="13.4" y="4" width="6.6" height="6.6" rx="2" />,
  },
  Settings2: {
    line: (
      <>
        <path d="M4 7h8.6M17.4 7H20M4 17h2.6M11.4 17H20" />
        <circle cx="15" cy="7" r="2.4" />
        <circle cx="9" cy="17" r="2.4" />
      </>
    ),
    pop: (
      <>
        <circle cx="15" cy="7" r="2.4" />
        <circle cx="9" cy="17" r="2.4" />
      </>
    ),
  },
  CircleAlert: { line: <><circle cx="12" cy="12" r="8.6" /><path d="M12 7.8v4.6" /></>, pop: <circle cx="12" cy="16" r="1.3" /> },
  TriangleAlert: {
    line: <><path d="M10.3 4.4 3.1 17.4a2 2 0 0 0 1.7 3h14.4a2 2 0 0 0 1.7-3L13.7 4.4a2 2 0 0 0-3.4 0z" /><path d="M12 9.4v4" /></>,
    pop: <circle cx="12" cy="16.8" r="1.3" />,
  },
  Sun: {
    line: <path d="M12 2.8v1.8M12 19.4v1.8M4.2 4.2l1.3 1.3M18.5 18.5l1.3 1.3M2.8 12h1.8M19.4 12h1.8M4.2 19.8l1.3-1.3M18.5 5.5l1.3-1.3" />,
    pop: <circle cx="12" cy="12" r="4.2" />,
  },
  Moon: { line: <path d="M20 14.6A8 8 0 0 1 9.4 4a8 8 0 1 0 10.6 10.6z" />, tint: <path d="M20 14.6A8 8 0 0 1 9.4 4a8 8 0 1 0 10.6 10.6z" /> },
  Monitor: {
    line: <><rect x="3" y="4.5" width="18" height="12" rx="2.4" /><path d="M9 20.5h6M12 16.5v4" /></>,
    tint: <rect x="3" y="4.5" width="18" height="12" rx="2.4" />,
  },
  Hash: { line: <path d="M5 9h15M4 15h15M10 3.5 8 20.5M16 3.5l-2 17" /> },

  // Line glyphs (no accent)
  Plus: { line: <path d="M12 5v14M5 12h14" /> },
  X: { line: <path d="M6 6l12 12M18 6 6 18" /> },
  Check: { line: <path d="m5 12.5 4.5 4.5L19 7.5" /> },
  CheckCheck: { line: <path d="m2.5 12.5 4.5 4.5 9-9.5M11.5 16l1 1 9-9.5" /> },
  ChevronDown: { line: <path d="m6 9 6 6 6-6" /> },
  ChevronUp: { line: <path d="m6 15 6-6 6 6" /> },
  ChevronLeft: { line: <path d="m15 6-6 6 6 6" /> },
  ChevronRight: { line: <path d="m9 6 6 6-6 6" /> },
  ArrowLeft: { line: <path d="M19 12H5M11 6l-6 6 6 6" /> },
  ArrowRight: { line: <path d="M5 12h14M13 6l6 6-6 6" /> },
  ArrowUp: { line: <path d="M12 19V5M6 11l6-6 6 6" /> },
  ArrowUpRight: { line: <path d="M7 17 17 7M8.5 7H17v8.5" /> },
  CornerDownRight: { line: <path d="M5 5v6a3 3 0 0 0 3 3h11M15 10l4 4-4 4" /> },
  RefreshCw: { line: <path d="M19.5 12a7.5 7.5 0 0 1-13 5.1M4.5 12a7.5 7.5 0 0 1 13-5.1M17.5 3.5v3.4h-3.4M6.5 20.5v-3.4h3.4" /> },
  RotateCcw: { line: <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9M4.5 4.5V9H9" /> },
  EllipsisVertical: {
    line: null,
    pop: (
      <g style={{ fill: "currentColor" }}>
        <circle cx="12" cy="5.5" r="1.7" />
        <circle cx="12" cy="12" r="1.7" />
        <circle cx="12" cy="18.5" r="1.7" />
      </g>
    ),
  },
};
