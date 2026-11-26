import "server-only";
import { createClient } from "@/lib/supabase/server";
import { canModerate, type Viewer } from "@/lib/auth";
import type { CommentNode, CommentRow, FeedPost, PostView } from "@/lib/types";

export type FeedSort = "hot" | "new" | "top";

type FeedOptions = {
  clubIds?: string[];
  sort?: FeedSort;
  limit?: number;
  search?: string;
  pinnedFirst?: boolean;
  ids?: string[];
};

/** Signed URLs for private storage objects, keyed by path. */
export async function signAttachments(paths: (string | null)[]) {
  const unique = [...new Set(paths.filter((p): p is string => Boolean(p)))];
  // Seeded demo content points at public image URLs; those need no signing.
  const external = unique.filter(isExternalUrl);
  const stored = unique.filter((p) => !isExternalUrl(p));
  const urls = new Map<string, string>(external.map((u) => [u, u]));
  if (!stored.length) return urls;
  const supabase = await createClient();
  const { data } = await supabase.storage.from("attachments").createSignedUrls(stored, 60 * 60);
  for (const d of data ?? []) if (d.signedUrl) urls.set(d.path!, d.signedUrl);
  return urls;
}

const isExternalUrl = (p: string) => /^https?:\/\//i.test(p);

/** Reddit-style "hot": score decays with age so fresh discussion floats up. */
function hotRank(p: FeedPost) {
  const hours = (Date.now() - new Date(p.created_at).getTime()) / 36e5;
  return (p.score + p.comment_count * 0.5 + 1) / Math.pow(hours + 2, 1.5);
}

export async function getFeed(viewer: Viewer, opts: FeedOptions = {}): Promise<PostView[]> {
  const supabase = await createClient();
  const { sort = "hot", limit = 40 } = opts;

  let query = supabase.from("post_feed").select("*");
  if (opts.clubIds) {
    if (!opts.clubIds.length) return [];
    query = query.in("club_id", opts.clubIds);
  }
  if (opts.ids) {
    if (!opts.ids.length) return [];
    query = query.in("id", opts.ids);
  }
  if (opts.search) {
    const term = opts.search.replace(/[%_,()]/g, " ").trim();
    query = query.or(`title.ilike.%${term}%,body.ilike.%${term}%`);
  }
  query = sort === "top" ? query.order("score", { ascending: false }) : query.order("created_at", { ascending: false });
  const { data, error } = await query.limit(sort === "hot" ? 200 : limit);
  if (error) throw new Error(error.message);

  let posts = (data ?? []) as FeedPost[];
  if (sort === "hot") posts = posts.sort((a, b) => hotRank(b) - hotRank(a)).slice(0, limit);
  if (opts.pinnedFirst) posts = [...posts.filter((p) => p.is_pinned), ...posts.filter((p) => !p.is_pinned)];

  return enrichPosts(viewer, posts);
}

export async function getPost(viewer: Viewer, id: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("post_feed").select("*").eq("id", id).maybeSingle();
  if (!data) return null;
  const [post] = await enrichPosts(viewer, [data as FeedPost]);
  return post;
}

async function enrichPosts(viewer: Viewer, posts: FeedPost[]): Promise<PostView[]> {
  if (!posts.length) return [];
  const supabase = await createClient();
  const ids = posts.map((p) => p.id);
  const [{ data: votes }, { data: marks }, urls] = await Promise.all([
    supabase.from("post_votes").select("post_id, value").eq("user_id", viewer.id).in("post_id", ids),
    supabase.from("bookmarks").select("post_id").eq("user_id", viewer.id).in("post_id", ids),
    signAttachments(posts.map((p) => p.attachment_path)),
  ]);
  const voteMap = new Map((votes ?? []).map((v) => [v.post_id, v.value as -1 | 1]));
  const markSet = new Set((marks ?? []).map((m) => m.post_id));

  return posts.map((p) => ({
    ...p,
    my_vote: voteMap.get(p.id) ?? 0,
    bookmarked: markSet.has(p.id),
    can_moderate: canModerate(viewer, p.club_id),
    attachment_url: p.attachment_path ? urls.get(p.attachment_path) ?? null : null,
  }));
}

/** Loads a post's comments and nests them into a reply tree. */
export async function getCommentTree(postId: string): Promise<CommentNode[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("comments")
    .select("*, author:profiles!comments_author_id_fkey(id, full_name, role, admin_title, avatar_url)")
    .eq("post_id", postId)
    .order("created_at", { ascending: true });

  const nodes = new Map<string, CommentNode>();
  ((data ?? []) as CommentRow[]).forEach((c) => nodes.set(c.id, { ...c, replies: [] }));
  const roots: CommentNode[] = [];
  nodes.forEach((node) => {
    const parent = node.parent_id ? nodes.get(node.parent_id) : null;
    if (parent) parent.replies.push(node);
    else roots.push(node);
  });
  return roots;
}

export async function getUnreadCount(viewer: Viewer) {
  const supabase = await createClient();
  const { count } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", viewer.id)
    .eq("is_read", false);
  return count ?? 0;
}
