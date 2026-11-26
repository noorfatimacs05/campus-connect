"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Download, ExternalLink, FileText, Maximize2, X } from "@/components/ui/icons";
import { hostname } from "@/lib/utils";

const isImage = (name: string | null) => !!name && /\.(png|jpe?g|gif|webp)$/i.test(name);

function Lightbox({ url, name, onClose }: { url: string; name: string; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return createPortal(
    <div role="dialog" aria-modal aria-label={name} onClick={onClose} className="fixed inset-0 z-[60] grid place-items-center bg-[rgb(10_11_18/0.82)] p-4 backdrop-blur-md animate-[fade-up_.2s_ease] sm:p-10">
      {/* eslint-disable-next-line @next/next/no-img-element -- signed, short-lived storage URLs */}
      <img src={url} alt={name} onClick={(e) => e.stopPropagation()} className="max-h-full max-w-full rounded-[18px] object-contain animate-pop" />
      <div className="absolute top-4 right-4 flex gap-2">
        <a href={url} target="_blank" rel="noreferrer" download onClick={(e) => e.stopPropagation()} className="grid size-10 place-items-center rounded-full bg-white/12 text-white backdrop-blur-xl transition-colors hover:bg-white/20" aria-label="Open original">
          <Download className="size-[18px]" />
        </a>
        <button onClick={onClose} className="grid size-10 place-items-center rounded-full bg-white/12 text-white backdrop-blur-xl transition-colors hover:bg-white/20" aria-label="Close">
          <X className="size-5" />
        </button>
      </div>
    </div>,
    document.body,
  );
}

/** Uploaded file: a framed image that opens in a lightbox, or a download tile for documents. */
export function Attachment({ url, name, compact }: { url: string; name: string | null; compact?: boolean }) {
  const [open, setOpen] = useState(false);

  if (isImage(name)) {
    return (
      <>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group/img relative mt-3 block w-full cursor-zoom-in overflow-hidden rounded-[20px] bg-surface-3 ring-1 ring-line ring-inset"
          aria-label={`View image ${name ?? ""}`}
        >
          {!compact && (
            // Blurred fill behind a contained image so tall/wide photos never look letterboxed.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="" aria-hidden className="absolute inset-0 size-full scale-110 object-cover opacity-50 blur-2xl" />
          )}
          {/* eslint-disable-next-line @next/next/no-img-element -- signed, short-lived storage URLs */}
          <img
            src={url}
            alt={name ?? "Attachment"}
            loading="lazy"
            className={compact ? "max-h-[440px] w-full object-cover transition-transform duration-500 group-hover/img:scale-[1.015]" : "relative mx-auto max-h-[620px] w-auto object-contain"}
          />
          <span className="absolute right-3 bottom-3 grid size-8 place-items-center rounded-full bg-black/35 text-white opacity-0 backdrop-blur-md transition-opacity group-hover/img:opacity-100">
            <Maximize2 className="size-3.5" />
          </span>
        </button>
        {open && <Lightbox url={url} name={name ?? "Image"} onClose={() => setOpen(false)} />}
      </>
    );
  }
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="mt-3 flex items-center gap-3 rounded-[20px] bg-surface-2 p-3 ring-1 ring-line transition-colors ring-inset hover:ring-line-strong"
    >
      <span className="grid size-10 place-items-center rounded-[14px] bg-accent-soft text-accent-ink"><FileText className="size-5" /></span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{name ?? "Attachment"}</span>
        <span className="text-xs text-muted">Document · tap to open</span>
      </span>
      <Download className="size-4 text-muted" />
    </a>
  );
}

export function LinkPreview({ url }: { url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer noopener"
      className="mt-3 flex items-center gap-3 rounded-[20px] bg-surface-2 p-3 ring-1 ring-line transition-colors ring-inset hover:ring-accent"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- third-party favicon */}
      <img src={`https://www.google.com/s2/favicons?domain=${hostname(url)}&sz=64`} alt="" className="size-10 rounded-full bg-surface p-2" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{hostname(url)}</span>
        <span className="block truncate text-xs text-muted">{url}</span>
      </span>
      <ExternalLink className="size-4 shrink-0 text-muted" />
    </a>
  );
}
