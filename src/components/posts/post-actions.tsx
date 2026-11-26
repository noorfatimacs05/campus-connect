"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  ArrowBigDown, ArrowBigUp, Bookmark, EllipsisVertical, Link2, Lock, LockOpen, Pencil, Pin, PinOff, Trash2,
} from "@/components/ui/icons";
import { deletePost, setPostFlag, toggleBookmark, vote } from "@/app/actions/posts";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dropdown, DropdownContent, DropdownItem, DropdownLabel, DropdownSeparator, DropdownTrigger } from "@/components/ui/dropdown";
import { cn } from "@/lib/utils";
import type { PostView } from "@/lib/types";

/** Up/down vote pill with optimistic updates — the count changes instantly, then syncs. */
export function VoteControl({ postId, score, myVote, vertical }: { postId: string; score: number; myVote: -1 | 0 | 1; vertical?: boolean }) {
  const [state, setState] = useState({ score, myVote });
  const [optimistic, setOptimistic] = useOptimistic(state);
  const [, start] = useTransition();

  function cast(dir: -1 | 1) {
    const next = optimistic.myVote === dir ? 0 : dir;
    const nextState = { myVote: next as -1 | 0 | 1, score: optimistic.score - optimistic.myVote + next };
    start(async () => {
      setOptimistic(nextState);
      const r = await vote(postId, nextState.myVote);
      if (r.ok) setState(nextState);
      else toast.error(r.error);
    });
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full bg-surface-2 p-0.5 ring-1 ring-line ring-inset transition-colors",
        vertical && "flex-col",
        optimistic.myVote === 1 && "bg-accent-soft",
        optimistic.myVote === -1 && "bg-danger-soft",
      )}
    >
      <button
        type="button"
        onClick={() => cast(1)}
        aria-label="Upvote"
        aria-pressed={optimistic.myVote === 1}
        className={cn("grid size-8 place-items-center rounded-full transition-all hover:bg-surface active:scale-90", optimistic.myVote === 1 ? "text-accent" : "text-muted hover:text-accent")}
      >
        <ArrowBigUp className={cn("size-5", optimistic.myVote === 1 && "fill-current")} />
      </button>
      <span
        aria-live="polite"
        className={cn("min-w-6 text-center text-[13px] font-bold tabular-nums", optimistic.myVote === 1 ? "text-accent-ink" : optimistic.myVote === -1 ? "text-danger" : "text-ink")}
      >
        {optimistic.score}
      </span>
      <button
        type="button"
        onClick={() => cast(-1)}
        aria-label="Downvote"
        aria-pressed={optimistic.myVote === -1}
        className={cn("grid size-8 place-items-center rounded-full transition-all hover:bg-surface active:scale-90", optimistic.myVote === -1 ? "text-danger" : "text-muted hover:text-danger")}
      >
        <ArrowBigDown className={cn("size-5", optimistic.myVote === -1 && "fill-current")} />
      </button>
    </div>
  );
}

export function BookmarkButton({ postId, bookmarked }: { postId: string; bookmarked: boolean }) {
  const [saved, setSaved] = useState(bookmarked);
  const [optimistic, setOptimistic] = useOptimistic(saved);
  const [, start] = useTransition();
  return (
    <button
      type="button"
      aria-label={optimistic ? "Remove bookmark" : "Bookmark post"}
      aria-pressed={optimistic}
      onClick={() =>
        start(async () => {
          setOptimistic(!optimistic);
          const r = await toggleBookmark(postId, !optimistic);
          if (r.ok) {
            setSaved(!optimistic);
            toast.success(r.message);
          } else toast.error(r.error);
        })
      }
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition-colors",
        optimistic ? "bg-warning-soft text-warning" : "bg-surface-2 text-muted ring-1 ring-line ring-inset hover:text-ink",
      )}
    >
      <Bookmark className={cn("size-4", optimistic && "fill-current")} />
      <span className="hidden sm:inline">{optimistic ? "Saved" : "Save"}</span>
    </button>
  );
}

/** Overflow menu: share for everyone, edit/delete for the author, pin/lock/remove for moderators. */
export function PostMenu({ post, isAuthor, onEdit, redirectAfterDelete }: { post: PostView; isAuthor: boolean; onEdit?: () => void; redirectAfterDelete?: string }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);

  async function flag(f: "is_pinned" | "is_locked", v: boolean) {
    const r = await setPostFlag(post.id, f, v);
    if (r.ok) {
      toast.success(r.message);
      router.refresh();
    } else toast.error(r.error);
  }

  return (
    <>
      <Dropdown>
        <DropdownTrigger className="grid size-9 place-items-center rounded-full text-muted outline-none hover:bg-surface-3 hover:text-ink data-[state=open]:bg-surface-3" aria-label="Post options">
          <EllipsisVertical className="size-4" />
        </DropdownTrigger>
        <DropdownContent>
          <DropdownItem
            onSelect={() => {
              navigator.clipboard.writeText(`${location.origin}/posts/${post.id}`);
              toast.success("Link copied");
            }}
          >
            <Link2 /> Copy link
          </DropdownItem>
          {isAuthor && onEdit && (
            <DropdownItem onSelect={onEdit}>
              <Pencil /> Edit post
            </DropdownItem>
          )}
          {post.can_moderate && (
            <>
              <DropdownSeparator />
              <DropdownLabel>Moderation</DropdownLabel>
              <DropdownItem onSelect={() => flag("is_pinned", !post.is_pinned)}>
                {post.is_pinned ? <PinOff /> : <Pin />} {post.is_pinned ? "Unpin post" : "Pin to top"}
              </DropdownItem>
              <DropdownItem onSelect={() => flag("is_locked", !post.is_locked)}>
                {post.is_locked ? <LockOpen /> : <Lock />} {post.is_locked ? "Unlock comments" : "Lock comments"}
              </DropdownItem>
            </>
          )}
          {(isAuthor || post.can_moderate) && (
            <>
              <DropdownSeparator />
              <DropdownItem danger onSelect={() => setConfirm(true)}>
                <Trash2 /> {isAuthor ? "Delete post" : "Remove post"}
              </DropdownItem>
            </>
          )}
        </DropdownContent>
      </Dropdown>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title={isAuthor ? "Delete this post?" : "Remove this post?"}
        description="The post and all of its comments will be permanently removed. This can't be undone."
        confirmLabel={isAuthor ? "Delete" : "Remove"}
        onConfirm={async () => {
          const r = await deletePost(post.id);
          if (r.ok) {
            toast.success(r.message);
            if (redirectAfterDelete) router.push(redirectAfterDelete);
            else router.refresh();
          } else toast.error(r.error);
        }}
      />
    </>
  );
}
