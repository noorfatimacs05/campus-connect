"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { FileText, ImagePlus, Link2, Paperclip, RefreshCw, X } from "@/components/ui/icons";
import { createPost } from "@/app/actions/posts";
import { FormError } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ClubIcon } from "@/components/ui/club-icon";
import { ALLOWED_UPLOAD_TYPES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { LinkPreview } from "./attachment";
import { formatBytes, useAttachment } from "./use-attachment";

type ClubOption = { id: string; name: string; slug: string; icon: string; color: string };

const IMAGE_TYPES = ALLOWED_UPLOAD_TYPES.filter((t) => t.startsWith("image/"));
const DOC_TYPES = ALLOWED_UPLOAD_TYPES.filter((t) => !t.startsWith("image/"));
const looksLikeUrl = (s: string) => /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(s.trim());

function grow(el: HTMLTextAreaElement) {
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight}px`;
}

/**
 * Create-post editor: pick a club, write a title and body, then add an image, file or link
 * from the toolbar. Images can also be pasted or dropped anywhere on the card.
 */
export function Composer({ clubs, defaultClubId, userId }: { clubs: ClubOption[]; defaultClubId?: string; userId: string }) {
  const router = useRouter();
  const [clubId, setClubId] = useState(defaultClubId ?? (clubs.length === 1 ? clubs[0].id : ""));
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [link, setLink] = useState("");
  const [showLink, setShowLink] = useState(false);
  const [drag, setDrag] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const { attachment, attach, clear, uploading } = useAttachment(userId);
  const imageInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);

  const canPublish = !!clubId && title.trim().length >= 3 && !uploading && !pending;

  function submit() {
    if (!clubId) return setErrors({ club_id: "Pick a club to post in" });
    if (!canPublish) return;
    start(async () => {
      const r = await createPost({
        club_id: clubId,
        title,
        body,
        link_url: showLink ? link : "",
        attachment_path: attachment?.path ?? "",
        attachment_name: attachment?.name ?? "",
      });
      if (!r.ok) {
        setErrors(r.fieldErrors ?? {});
        setFormError(r.fieldErrors ? null : r.error);
        if (r.fieldErrors?.link_url) setShowLink(true);
        return;
      }
      toast.success(r.message);
      router.push(`/posts/${r.data!.id}`);
    });
  }

  function onFiles(files: FileList | null | undefined) {
    const f = files?.[0];
    if (f) void attach(f);
  }

  const tool = "group/tool inline-flex h-10 items-center gap-2 rounded-full py-1 pr-3.5 pl-1 text-[13px] font-semibold text-ink-2 transition-colors hover:bg-surface-3 hover:text-ink";
  const chip = (tone: string) => ({ background: `var(--c-${tone})`, color: `var(--c-${tone}-fg)` });
  const chipClass = "grid size-8 place-items-center rounded-full transition-transform group-hover/tool:scale-110";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
          e.preventDefault();
          submit();
        }
      }}
      onDragEnter={(e) => {
        if (!e.dataTransfer.types.includes("Files")) return;
        dragDepth.current++;
        setDrag(true);
      }}
      onDragOver={(e) => e.dataTransfer.types.includes("Files") && e.preventDefault()}
      onDragLeave={() => {
        dragDepth.current = Math.max(0, dragDepth.current - 1);
        if (!dragDepth.current) setDrag(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        dragDepth.current = 0;
        setDrag(false);
        onFiles(e.dataTransfer.files);
      }}
      className="card relative overflow-hidden !p-0"
    >
      {/* Club picker */}
      <div className="border-b border-line px-4 pt-4 pb-3 sm:px-6 sm:pt-5">
        <p className="label-eyebrow mb-2">Post to</p>
        <div className="scrollbar-none -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1" role="radiogroup" aria-label="Club">
          {clubs.map((c) => {
            const on = c.id === clubId;
            return (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  setClubId(c.id);
                  setErrors((e) => ({ ...e, club_id: "" }));
                }}
                className={cn(
                  "flex h-10 shrink-0 items-center gap-2 rounded-full py-1 pr-4 pl-1 text-[13px] font-semibold transition-all",
                  on ? "bg-ink text-bg" : "bg-surface-2 text-ink-2 ring-1 ring-line ring-inset hover:text-ink hover:ring-line-strong",
                )}
              >
                <ClubIcon icon={c.icon} color={c.color} size={30} />
                {c.name}
              </button>
            );
          })}
        </div>
        {errors.club_id && <p className="mt-1.5 text-xs font-semibold text-danger">{errors.club_id}</p>}
      </div>

      <div className="px-4 pt-4 sm:px-6 sm:pt-5">
        <FormError message={formError} />
        <textarea
          value={title}
          onChange={(e) => {
            setTitle(e.target.value.replace(/\n/g, ""));
            grow(e.target);
          }}
          rows={1}
          maxLength={140}
          autoFocus
          placeholder="Give it a clear title"
          aria-label="Title"
          aria-invalid={!!errors.title}
          className="block w-full resize-none bg-transparent font-display text-[24px] leading-tight font-bold outline-none placeholder:text-faint sm:text-[28px]"
        />
        {errors.title && <p className="mt-1 text-xs font-semibold text-danger">{errors.title}</p>}

        <textarea
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            grow(e.target);
          }}
          onPaste={(e) => {
            const img = [...e.clipboardData.files].find((f) => f.type.startsWith("image/"));
            if (img) {
              e.preventDefault();
              void attach(img);
            }
          }}
          rows={4}
          maxLength={5000}
          placeholder="Add details, a question or context… (you can paste an image here)"
          aria-label="Body"
          className="mt-3 block min-h-28 w-full resize-none bg-transparent text-[15.5px] leading-relaxed text-ink-2 outline-none placeholder:text-faint"
        />

        {showLink && (
          <div className="mt-2 animate-fade-up">
            <div className={cn("flex items-center gap-2 rounded-full bg-surface-2 py-1 pr-1 pl-4 ring-1 ring-line ring-inset focus-within:ring-accent", errors.link_url && "ring-danger")}>
              <Link2 className="size-4 shrink-0 text-muted" />
              <input
                value={link}
                onChange={(e) => setLink(e.target.value)}
                autoFocus
                inputMode="url"
                placeholder="Paste a link: repo, article, form…"
                aria-label="Link"
                className="h-9 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-faint"
              />
              <button type="button" onClick={() => { setShowLink(false); setLink(""); }} className="grid size-8 place-items-center rounded-full text-muted hover:bg-surface-3 hover:text-ink" aria-label="Remove link">
                <X className="size-4" />
              </button>
            </div>
            {errors.link_url && <p className="mt-1 pl-4 text-xs font-semibold text-danger">{errors.link_url}</p>}
            {looksLikeUrl(link) && <LinkPreview url={/^https?:\/\//i.test(link) ? link.trim() : `https://${link.trim()}`} />}
          </div>
        )}

        {attachment && (
          <div className="mt-3 animate-fade-up">
            {attachment.kind === "image" && attachment.preview ? (
              <div className="group relative overflow-hidden rounded-[20px] bg-surface-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                <img src={attachment.preview} alt="" className={cn("max-h-[420px] w-full object-cover transition-all duration-500", uploading && "scale-[1.02] opacity-60 blur-[2px]")} />
                {uploading && (
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="glass-strong flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold"><Spinner className="size-4" /> Uploading…</span>
                  </span>
                )}
                <div className="absolute top-3 right-3 flex gap-1.5">
                  <button type="button" onClick={() => imageInput.current?.click()} className="glass-strong grid size-9 place-items-center rounded-full text-ink transition-transform hover:scale-105" aria-label="Replace image">
                    <RefreshCw className="size-4" />
                  </button>
                  <button type="button" onClick={() => void clear()} className="glass-strong grid size-9 place-items-center rounded-full text-ink transition-transform hover:scale-105 hover:text-danger" aria-label="Remove image">
                    <X className="size-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-[20px] bg-surface-2 p-2.5 ring-1 ring-line ring-inset">
                <span className="grid size-11 place-items-center rounded-[14px] bg-accent-soft text-accent-ink">{uploading ? <Spinner className="size-4" /> : <FileText className="size-5" />}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{attachment.name}</span>
                  <span className="text-xs text-muted">{uploading ? "Uploading…" : formatBytes(attachment.size)}</span>
                </span>
                <button type="button" onClick={() => void clear()} className="grid size-8 place-items-center rounded-full text-muted hover:bg-surface-3 hover:text-danger" aria-label="Remove file">
                  <X className="size-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Toolbar */}
      <div className="mt-4 flex flex-wrap items-center gap-1 border-t border-line px-3 py-3 sm:px-4">
        <button type="button" onClick={() => imageInput.current?.click()} className={cn(tool, attachment?.kind === "image" && "text-accent-ink")}>
          <span className={chipClass} style={chip("mint")}><ImagePlus className="size-[17px]" /></span> Image
        </button>
        <button type="button" onClick={() => fileInput.current?.click()} className={cn(tool, attachment?.kind === "file" && "text-accent-ink")}>
          <span className={chipClass} style={chip("sky")}><Paperclip className="size-[17px]" /></span> <span className="hidden sm:inline">File</span>
        </button>
        <button type="button" onClick={() => setShowLink(true)} className={cn(tool, showLink && "text-accent-ink")}>
          <span className={chipClass} style={chip("lavender")}><Link2 weight="duotone" className="size-[17px]" /></span> <span className="hidden sm:inline">Link</span>
        </button>

        <div className="ml-auto flex items-center gap-2">
          <span className="hidden text-[11px] font-medium text-faint md:inline">Ctrl + Enter to publish</span>
          <Button variant="ghost" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" variant="accent" disabled={!canPublish}>
            {(pending || uploading) && <Spinner />} {uploading ? "Uploading…" : "Publish"}
          </Button>
        </div>
      </div>

      <input ref={imageInput} type="file" hidden accept={IMAGE_TYPES.join(",")} onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
      <input ref={fileInput} type="file" hidden accept={DOC_TYPES.join(",")} onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />

      {drag && (
        <div className="pointer-events-none absolute inset-2 z-20 grid place-items-center rounded-[22px] border-2 border-dashed border-accent bg-accent-soft backdrop-blur-sm">
          <span className="flex flex-col items-center gap-2 text-accent-ink">
            <ImagePlus className="size-8" />
            <span className="text-sm font-bold">Drop to attach</span>
            <span className="text-xs font-medium text-muted">Images, PDF, Word or PowerPoint</span>
          </span>
        </div>
      )}
    </form>
  );
}
