import Link from "next/link";
import { Lock, MessageCircle, Pin } from "@/components/ui/icons";
import { ClubIcon } from "@/components/ui/club-icon";
import { Badge } from "@/components/ui/badge";
import { timeAgo, formatDateTime } from "@/lib/utils";
import type { PostView } from "@/lib/types";
import { BookmarkButton, PostMenu, VoteControl } from "./post-actions";
import { Attachment, LinkPreview } from "./attachment";
import { AuthorBadges, AuthorLink } from "./author-line";
import { Avatar } from "@/components/ui/avatar";

/** Feed card. The whole card links to the thread; interactive controls sit above the link layer. */
export function PostCard({ post, viewerId, showClub = true }: { post: PostView; viewerId: string; showClub?: boolean }) {
  return (
    <article className="card card-hover group relative p-4 sm:p-5 animate-fade-up">
      <Link href={`/posts/${post.id}`} className="absolute inset-0 rounded-[inherit]" aria-label={post.title} />

      <header className="relative flex items-center gap-2.5 text-[13px] text-muted">
        {showClub ? (
          <Link href={`/c/${post.club_slug}`} className="relative z-10 flex items-center gap-2 font-semibold text-ink hover:underline">
            <ClubIcon icon={post.club_icon} color={post.club_color} size={28} />
            {post.club_name}
          </Link>
        ) : null}
        <span className="relative z-10 flex min-w-0 flex-wrap items-center gap-1.5">
          {showClub && <span aria-hidden>·</span>}
          <Avatar id={post.author_id} name={post.author_name} src={post.author_avatar} size={20} />
          <AuthorLink id={post.author_id} name={post.author_name} />
          <AuthorBadges title={post.author_title} isMod={post.author_is_mod} />
          <span aria-hidden>·</span>
          <time dateTime={post.created_at} title={formatDateTime(post.created_at)}>{timeAgo(post.created_at)}</time>
        </span>
        <div className="relative z-10 ml-auto flex items-center gap-1">
          {post.is_pinned && <Badge tone="warning"><Pin /> Pinned</Badge>}
          {post.is_locked && <Badge tone="neutral"><Lock /> Locked</Badge>}
          <PostMenu post={post} isAuthor={post.author_id === viewerId} />
        </div>
      </header>

      <h2 className="relative mt-3 font-display text-[20px] leading-[1.2] font-bold text-balance transition-colors group-hover:text-accent-ink">{post.title}</h2>
      {post.body && <p className="relative mt-1.5 line-clamp-3 text-[14.5px] leading-relaxed text-ink-2">{post.body}</p>}

      <div className="relative z-10">
        {post.link_url && <LinkPreview url={post.link_url} />}
        {post.attachment_url && <Attachment url={post.attachment_url} name={post.attachment_name} compact />}
      </div>

      <footer className="relative z-10 mt-4 flex items-center gap-1.5">
        <VoteControl postId={post.id} score={post.score} myVote={post.my_vote} />
        <Link href={`/posts/${post.id}#comments`} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-surface-2 px-3 text-[13px] font-semibold text-muted ring-1 ring-line transition-colors ring-inset hover:text-ink">
          <MessageCircle className="size-4" />
          {post.comment_count} <span className="hidden sm:inline">{post.comment_count === 1 ? "comment" : "comments"}</span>
        </Link>
        <div className="ml-auto">
          <BookmarkButton postId={post.id} bookmarked={post.bookmarked} />
        </div>
      </footer>
    </article>
  );
}
