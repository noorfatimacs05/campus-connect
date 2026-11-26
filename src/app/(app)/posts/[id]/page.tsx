import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Lock } from "@/components/ui/icons";
import { isMember, requireViewer } from "@/lib/auth";
import { getCommentTree, getPost } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { PostDetail } from "@/components/posts/post-detail";
import { Discussion } from "@/components/posts/comments";
import { JoinButton } from "@/components/clubs/join-button";

export async function generateMetadata({ params }: PageProps<"/posts/[id]">) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("posts").select("title").eq("id", id).maybeSingle();
  return { title: data?.title ?? "Post" };
}

export default async function PostPage({ params }: PageProps<"/posts/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const viewer = await requireViewer();
  const post = await getPost(viewer, id);
  if (!post) notFound();

  const supabase = await createClient();
  const [comments, { data: mods }] = await Promise.all([
    getCommentTree(post.id),
    supabase.from("club_members").select("user_id").eq("club_id", post.club_id).eq("is_moderator", true),
  ]);

  const member = isMember(viewer, post.club_id);
  // Mirrors the RLS policy: members can comment unless locked; moderators always can.
  const canReply = post.can_moderate || (member && !post.is_locked);

  return (
    <div className="mx-auto max-w-3xl">
      <Link href={`/c/${post.club_slug}`} className="glass-btn mb-5 inline-flex h-9 items-center gap-1.5 rounded-full pr-4 pl-3 text-sm font-semibold text-ink-2 transition-colors hover:text-ink">
        <ArrowLeft className="size-4" /> {post.club_name}
      </Link>

      <PostDetail post={post} viewerId={viewer.id} />

      <section id="comments" className="mt-6 scroll-mt-24">
        <h2 className="mb-3 flex items-center gap-2 px-1 font-display text-xl font-bold">
          Discussion <span className="rounded-full bg-surface-3 px-2.5 py-0.5 font-sans text-sm font-bold text-muted">{post.comment_count}</span>
        </h2>

        <Discussion
          comments={comments}
          ctx={{
            postId: post.id,
            viewerId: viewer.id,
            viewerName: viewer.profile.full_name,
            viewerAvatar: viewer.profile.avatar_url,
            canModerate: post.can_moderate,
            canReply,
            moderatorIds: (mods ?? []).map((m) => m.user_id),
          }}
          blocked={
            post.is_locked ? (
              <p className="flex items-center gap-2 rounded-full bg-surface-2 px-4 py-3 text-sm font-medium text-muted ring-1 ring-line ring-inset"><Lock className="size-4" /> A moderator locked this thread. New comments are turned off.</p>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] bg-surface-2 py-2 pr-2 pl-4 text-sm font-medium text-muted ring-1 ring-line ring-inset">
                Join {post.club_name} to join the discussion.
                <JoinButton clubId={post.club_id} clubName={post.club_name} joined={false} />
              </div>
            )
          }
        />
      </section>
    </div>
  );
}
