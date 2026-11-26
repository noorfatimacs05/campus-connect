"use client";

import { useRouter } from "next/navigation";
import { createContext, startTransition, use, useOptimistic, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { ArrowUp, ChevronDown, ChevronUp, MessageCircle } from "@/components/ui/icons";
import { addComment, deleteComment, editComment } from "@/app/actions/comments";
import { Avatar } from "@/components/ui/avatar";
import { Spinner } from "@/components/ui/spinner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { AuthorBadges, AuthorLink } from "./author-line";
import { cn, formatDateTime, timeAgo } from "@/lib/utils";
import type { CommentNode } from "@/lib/types";

type Ctx = { postId: string; viewerId: string; viewerName: string; viewerAvatar?: string | null; canModerate: boolean; canReply: boolean; moderatorIds: string[] };
type Pending = { id: string; body: string; parentId: string | null };

const OptimisticCtx = createContext<(p: Pending) => void>(() => {});

function grow(el: HTMLTextAreaElement) {
  el.style.height = "auto";
  el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
}

/** Chat-style input: grows with its content, Enter sends, Shift+Enter adds a line. */
export function CommentForm({ postId, parentId, viewerId, viewerName, viewerAvatar, autoFocus, onDone, placeholder, initial, commentId, compact }: {
  postId: string;
  parentId: string | null;
  viewerId: string;
  viewerName: string;
  viewerAvatar?: string | null;
  autoFocus?: boolean;
  onDone?: () => void;
  placeholder?: string;
  initial?: string;
  commentId?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const addOptimistic = use(OptimisticCtx);
  const [body, setBody] = useState(initial ?? "");
  const [saving, startSave] = useTransition();
  const ref = useRef<HTMLTextAreaElement>(null);

  function submit() {
    const text = body.trim();
    if (!text) return;
    if (commentId) {
      startSave(async () => {
        const r = await editComment(commentId, postId, text);
        if (!r.ok) return void toast.error(r.error);
        onDone?.();
        router.refresh();
      });
      return;
    }
    // Show the comment instantly; the server render replaces it once saved.
    setBody("");
    if (ref.current) ref.current.style.height = "auto";
    onDone?.();
    startTransition(async () => {
      addOptimistic({ id: `tmp-${Date.now()}`, body: text, parentId });
      const r = await addComment(postId, text, parentId);
      if (!r.ok) {
        toast.error(r.error);
        setBody(text);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="flex items-end gap-2.5">
      {!commentId && <Avatar id={viewerId} name={viewerName} src={viewerAvatar} size={compact ? 28 : 36} className="mb-0.5" />}
      <div className="flex min-w-0 flex-1 items-end gap-1 rounded-[22px] bg-surface-2 py-1 pr-1 pl-4 ring-1 ring-line transition-all ring-inset focus-within:bg-surface focus-within:ring-accent">
        <textarea
          ref={ref}
          value={body}
          autoFocus={autoFocus}
          onChange={(e) => {
            setBody(e.target.value);
            grow(e.target);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
            if (e.key === "Escape" && onDone) onDone();
          }}
          rows={1}
          maxLength={2000}
          placeholder={placeholder ?? "Write a comment…"}
          aria-label={placeholder ?? "Write a comment"}
          className={cn("block max-h-[220px] min-w-0 flex-1 resize-none bg-transparent py-2 text-[14.5px] leading-snug outline-none placeholder:text-faint", compact && "text-[14px]")}
        />
        {onDone && (
          <button type="button" onClick={onDone} className="h-9 shrink-0 rounded-full px-3 text-xs font-semibold text-muted hover:text-ink">Cancel</button>
        )}
        <button
          type="button"
          onClick={submit}
          disabled={!body.trim() || saving}
          aria-label={commentId ? "Save" : "Send"}
          className="grid size-9 shrink-0 place-items-center rounded-full bg-[image:var(--grad-brand)] text-white transition-all disabled:bg-none disabled:bg-surface-3 disabled:text-faint enabled:hover:scale-105"
        >
          {saving ? <Spinner className="size-4" /> : <ArrowUp className="size-[18px]" strokeWidth={2.5} />}
        </button>
      </div>
    </div>
  );
}

const countAll = (n: CommentNode): number => n.replies.reduce((s, r) => s + 1 + countAll(r), 0);

function CommentItem({ node, ctx, depth }: { node: CommentNode; ctx: Ctx; depth: number }) {
  const router = useRouter();
  const [replying, setReplying] = useState(false);
  const [editing, setEditing] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const mine = node.author_id === ctx.viewerId;
  const sending = node.id.startsWith("tmp-");
  const name = node.author?.full_name ?? "Deleted user";
  const total = countAll(node);
  const action = "text-xs font-bold text-muted transition-colors hover:text-ink";

  return (
    <div id={`c-${node.id}`} className={cn("scroll-mt-24", sending ? "opacity-60" : "animate-fade-up")}>
      <div className="flex gap-2.5">
        <Avatar id={node.author_id} name={name} src={node.author?.avatar_url} size={depth ? 28 : 34} className="mt-0.5 shrink-0" />
        <div className="min-w-0 flex-1">
          {editing ? (
            <CommentForm postId={ctx.postId} parentId={null} viewerId={ctx.viewerId} viewerName={ctx.viewerName} viewerAvatar={ctx.viewerAvatar} commentId={node.id} initial={node.body} autoFocus onDone={() => setEditing(false)} />
          ) : (
            <div className={cn("w-fit max-w-full rounded-[20px] rounded-tl-[6px] px-3.5 py-2.5", mine ? "bg-accent-soft" : "bg-surface-2 ring-1 ring-line ring-inset")}>
              <div className="flex flex-wrap items-center gap-1.5 text-[13px]">
                <AuthorLink id={node.author_id} name={name} />
                <AuthorBadges title={node.author?.admin_title ?? null} isMod={ctx.moderatorIds.includes(node.author_id)} />
              </div>
              <p className="prose-body mt-0.5 text-[14.5px] leading-snug text-ink-2">{node.body}</p>
            </div>
          )}

          {!editing && (
            <div className="mt-1 flex items-center gap-3.5 pl-3.5">
              <time className="text-xs font-medium text-faint" dateTime={node.created_at} title={formatDateTime(node.created_at)}>
                {sending ? "Sending…" : timeAgo(node.created_at)}
                {node.edited_at && " · edited"}
              </time>
              {!sending && ctx.canReply && (
                <button onClick={() => setReplying((v) => !v)} className={action}>Reply</button>
              )}
              {!sending && mine && <button onClick={() => setEditing(true)} className={action}>Edit</button>}
              {!sending && (mine || ctx.canModerate) && (
                <ConfirmDialog
                  trigger={<button className={cn(action, "hover:text-danger")}>{mine ? "Delete" : "Remove"}</button>}
                  title={mine ? "Delete comment?" : "Remove comment?"}
                  description={node.replies.length ? "Replies to this comment will be removed too. This can't be undone." : "This can't be undone."}
                  confirmLabel={mine ? "Delete" : "Remove"}
                  onConfirm={async () => {
                    const r = await deleteComment(node.id, ctx.postId);
                    if (r.ok) {
                      toast(r.message);
                      router.refresh();
                    } else toast.error(r.error);
                  }}
                />
              )}
            </div>
          )}

          {replying && (
            <div className="mt-2.5">
              <CommentForm compact postId={ctx.postId} parentId={node.id} viewerId={ctx.viewerId} viewerName={ctx.viewerName} viewerAvatar={ctx.viewerAvatar} autoFocus placeholder={`Reply to ${name.split(" ")[0]}…`} onDone={() => setReplying(false)} />
            </div>
          )}

          {node.replies.length > 0 && (
            <div className="mt-2">
              <button onClick={() => setCollapsed((v) => !v)} className="mb-2 ml-3.5 inline-flex items-center gap-1.5 text-xs font-bold text-accent-ink hover:underline">
                <span className="h-px w-5 bg-line-strong" />
                {collapsed ? <>View {total} {total === 1 ? "reply" : "replies"} <ChevronDown className="size-3.5" /></> : <>Hide replies <ChevronUp className="size-3.5" /></>}
              </button>
              {!collapsed && (
                <div className={cn("space-y-3", depth >= 4 && "-ml-9")}>
                  {node.replies.map((r) => <CommentItem key={r.id} node={r} ctx={ctx} depth={depth + 1} />)}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function insert(tree: CommentNode[], p: Pending, ctx: Ctx): CommentNode[] {
  const node: CommentNode = {
    id: p.id,
    post_id: ctx.postId,
    parent_id: p.parentId,
    author_id: ctx.viewerId,
    body: p.body,
    created_at: new Date().toISOString(),
    edited_at: null,
    author: { id: ctx.viewerId, full_name: ctx.viewerName, role: "student", admin_title: null, avatar_url: ctx.viewerAvatar ?? null },
    replies: [],
  };
  if (!p.parentId) return [...tree, node];
  return tree.map((c) => (c.id === p.parentId ? { ...c, replies: [...c.replies, node] } : { ...c, replies: insert(c.replies, p, ctx) }));
}

/** Composer + thread with optimistic sends, so comments appear the moment you hit Enter. */
export function Discussion({ comments, ctx, blocked }: { comments: CommentNode[]; ctx: Ctx; blocked?: React.ReactNode }) {
  const [tree, addOptimistic] = useOptimistic(comments, (state: CommentNode[], p: Pending) => insert(state, p, ctx));

  return (
    <OptimisticCtx value={addOptimistic}>
      <div className="card p-4 sm:p-5">
        {tree.length ? (
          <div className="space-y-4">
            {tree.map((c) => <CommentItem key={c.id} node={c} ctx={ctx} depth={0} />)}
          </div>
        ) : (
          <div className="flex flex-col items-center py-8 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-surface-3 text-faint"><MessageCircle className="size-5" /></span>
            <p className="mt-3 text-sm font-semibold">No comments yet</p>
            <p className="text-xs text-muted">Start the conversation.</p>
          </div>
        )}

        <div className={cn("mt-5", tree.length && "border-t border-line pt-4")}>
          {ctx.canReply ? (
            <CommentForm postId={ctx.postId} parentId={null} viewerId={ctx.viewerId} viewerName={ctx.viewerName} viewerAvatar={ctx.viewerAvatar} placeholder="Add to the discussion…" />
          ) : (
            blocked
          )}
        </div>
      </div>
    </OptimisticCtx>
  );
}
