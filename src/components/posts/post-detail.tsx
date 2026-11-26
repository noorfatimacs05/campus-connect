"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Lock, MessageCircle, Pin } from "@/components/ui/icons";
import { updatePost } from "@/app/actions/posts";
import { ClubIcon } from "@/components/ui/club-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { CLUB_ORB, Orbs } from "@/components/ui/orbs";
import { BookmarkButton, PostMenu, VoteControl } from "./post-actions";
import { Attachment, LinkPreview } from "./attachment";
import { Avatar } from "@/components/ui/avatar";
import { AuthorBadges, AuthorLink } from "./author-line";
import { formatDateTime, timeAgo } from "@/lib/utils";
import type { PostView } from "@/lib/types";

/** Full post with in-place editing for its author. */
export function PostDetail({ post, viewerId }: { post: PostView; viewerId: string }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(post.title);
  const [body, setBody] = useState(post.body);
  const [link, setLink] = useState(post.link_url ?? "");
  const [pending, start] = useTransition();
  const isAuthor = post.author_id === viewerId;

  function save() {
    start(async () => {
      const r = await updatePost(post.id, { title, body, link_url: link });
      if (!r.ok) return void toast.error(r.error);
      toast.success(r.message);
      setEditing(false);
      router.refresh();
    });
  }

  return (
    <div className="relative isolate">
    <Orbs preset="corner" tone={CLUB_ORB[post.club_color]} />
    <article className="card p-5 sm:p-8">
      <header className="flex items-center gap-3 text-[13px] text-muted">
        <Link href={`/c/${post.club_slug}`}><ClubIcon icon={post.club_icon} color={post.club_color} size={44} /></Link>
        <div className="min-w-0 flex-1">
          <Link href={`/c/${post.club_slug}`} className="font-bold text-ink hover:underline">{post.club_name}</Link>
          <div className="flex flex-wrap items-center gap-1.5">
            <Avatar id={post.author_id} name={post.author_name} src={post.author_avatar} size={18} />
            <AuthorLink id={post.author_id} name={post.author_name} />
            <AuthorBadges title={post.author_title} isMod={post.author_is_mod} />
            <span>·</span>
            <time dateTime={post.created_at} title={formatDateTime(post.created_at)}>{timeAgo(post.created_at)}</time>
            {post.edited_at && <span className="text-faint">· edited</span>}
          </div>
        </div>
        {post.is_pinned && <Badge tone="warning"><Pin /> Pinned</Badge>}
        {post.is_locked && <Badge><Lock /> Locked</Badge>}
        <PostMenu post={post} isAuthor={isAuthor} onEdit={() => setEditing(true)} redirectAfterDelete={`/c/${post.club_slug}`} />
      </header>

      {editing ? (
        <div className="mt-5 space-y-3">
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="field font-display text-xl font-bold" aria-label="Title" />
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={8} className="field resize-y" aria-label="Body" />
          <input value={link} onChange={(e) => setLink(e.target.value)} className="field" placeholder="Link (optional)" aria-label="Link" />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
            <Button variant="accent" onClick={save} disabled={pending}>{pending && <Spinner />} Save changes</Button>
          </div>
        </div>
      ) : (
        <>
          <h1 className="mt-6 font-display text-[30px] leading-[1.08] font-extrabold text-balance sm:text-[38px]">{post.title}</h1>
          {post.body && <div className="prose-body mt-4 text-[16px] text-ink-2">{post.body}</div>}
          {post.link_url && <LinkPreview url={post.link_url} />}
          {post.attachment_url && <Attachment url={post.attachment_url} name={post.attachment_name} />}
        </>
      )}

      <footer className="mt-7 flex items-center gap-2 border-t border-line pt-4">
        <VoteControl postId={post.id} score={post.score} myVote={post.my_vote} />
        <a href="#comments" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-surface-2 px-3 text-[13px] font-semibold text-muted ring-1 ring-line ring-inset hover:text-ink"><MessageCircle className="size-4" /> {post.comment_count} {post.comment_count === 1 ? "comment" : "comments"}</a>
        <div className="ml-auto">
          <BookmarkButton postId={post.id} bookmarked={post.bookmarked} />
        </div>
      </footer>
    </article>
    </div>
  );
}
