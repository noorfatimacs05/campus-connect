export const CLUB_COLORS = ["lavender", "mint", "pink", "sky", "yellow", "peach"] as const;
export type ClubColor = (typeof CLUB_COLORS)[number];

export const CLUB_ICONS = [
  "code", "robot", "game", "shield", "heart", "book", "star",
  "rocket", "cpu", "palette", "camera", "music", "trophy", "globe", "mic", "flask",
] as const;

export const ADMIN_TITLES = ["HOD", "Head CR", "Head GR"] as const;

export const EVENT_CATEGORIES = [
  { value: "general", label: "General" },
  { value: "academic", label: "Academic" },
  { value: "technical", label: "Technical" },
  { value: "social", label: "Social" },
  { value: "career", label: "Career" },
] as const;

export const ANNOUNCEMENT_CATEGORIES = [
  { value: "general", label: "General" },
  { value: "academic", label: "Academic" },
  { value: "exam", label: "Exams" },
  { value: "event", label: "Event" },
  { value: "urgent", label: "Urgent" },
] as const;

/** CS roll numbers, e.g. FA23-BCS-001 or 23CS042. Mirrors the DB check constraint. */
export const ROLL_NUMBER_REGEX = /^(?=.*CS)[A-Z0-9-]{5,20}$/;

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const ALLOWED_UPLOAD_TYPES = [
  "image/png", "image/jpeg", "image/gif", "image/webp", "application/pdf", "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
];
