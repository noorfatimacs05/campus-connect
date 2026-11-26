export type Role = "student" | "admin";
export type AdminTitle = "HOD" | "Head CR" | "Head GR";

export type Profile = {
  id: string;
  full_name: string;
  roll_number: string;
  role: Role;
  admin_title: AdminTitle | null;
  bio: string;
  avatar_url: string | null;
  created_at: string;
};

export type Club = {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  created_at: string;
  member_count: number;
  post_count: number;
  last_post_at: string | null;
};

export type FeedPost = {
  id: string;
  club_id: string;
  author_id: string;
  title: string;
  body: string;
  link_url: string | null;
  attachment_path: string | null;
  attachment_name: string | null;
  is_pinned: boolean;
  is_locked: boolean;
  created_at: string;
  edited_at: string | null;
  author_name: string;
  author_title: AdminTitle | null;
  author_role: Role;
  author_is_mod: boolean;
  author_avatar: string | null;
  club_name: string;
  club_slug: string;
  club_color: string;
  club_icon: string;
  score: number;
  comment_count: number;
};

/** A post enriched with the viewer's own state, ready for <PostCard>. */
export type PostView = FeedPost & {
  my_vote: -1 | 0 | 1;
  bookmarked: boolean;
  can_moderate: boolean;
  attachment_url: string | null;
};

export type CommentRow = {
  id: string;
  post_id: string;
  parent_id: string | null;
  author_id: string;
  body: string;
  created_at: string;
  edited_at: string | null;
  author: Pick<Profile, "id" | "full_name" | "role" | "admin_title" | "avatar_url"> | null;
};

export type CommentNode = CommentRow & { replies: CommentNode[] };

export type Announcement = {
  id: string;
  author_id: string | null;
  title: string;
  body: string;
  category: string;
  link_url: string | null;
  attachment_path: string | null;
  attachment_name: string | null;
  published_at: string;
  author: Pick<Profile, "full_name" | "admin_title"> | null;
  attachment_url?: string | null;
};

export type EventRow = {
  id: string;
  title: string;
  description: string;
  venue: string;
  starts_at: string;
  ends_at: string | null;
  category: string;
  status: "scheduled" | "cancelled";
  created_by: string | null;
  created_at: string;
};

export type ClubRequest = {
  id: string;
  requested_by: string;
  name: string;
  description: string;
  reason: string;
  icon: string;
  color: string;
  status: "pending" | "approved" | "rejected";
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  requester?: Pick<Profile, "full_name" | "roll_number"> | null;
};

export type Notification = {
  id: string;
  kind: "comment" | "reply" | "request" | "moderator" | "announcement" | "event";
  title: string;
  body: string;
  link: string;
  is_read: boolean;
  created_at: string;
};

/** Result shape every server action returns, so forms can show inline feedback. */
export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };
