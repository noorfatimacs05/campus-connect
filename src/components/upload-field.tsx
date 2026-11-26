"use client";

import { FileText, ImageIcon, Paperclip, X } from "@/components/ui/icons";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { ALLOWED_UPLOAD_TYPES, MAX_UPLOAD_BYTES } from "@/lib/constants";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export type Uploaded = { path: string; name: string } | null;

/**
 * Drag-and-drop uploader. Files go straight from the browser to Supabase Storage
 * under the user's own folder (enforced by a storage RLS policy).
 */
export function UploadField({ userId, value, onChange }: { userId: string; value: Uploaded; onChange: (v: Uploaded) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  async function upload(file: File) {
    if (!ALLOWED_UPLOAD_TYPES.includes(file.type)) return toast.error("Upload an image, PDF, Word or PowerPoint file.");
    if (file.size > MAX_UPLOAD_BYTES) return toast.error("Files must be under 4 MB.");
    setBusy(true);
    const safeName = file.name.replace(/[^\w.\-]+/g, "_").slice(-80);
    const path = `${userId}/${crypto.randomUUID()}-${safeName}`;
    const { error } = await createClient().storage.from("attachments").upload(path, file, { contentType: file.type });
    setBusy(false);
    if (error) return toast.error(`Upload failed: ${error.message}`);
    setPreview(file.type.startsWith("image/") ? URL.createObjectURL(file) : null);
    onChange({ path, name: file.name });
  }

  async function remove() {
    if (value) await createClient().storage.from("attachments").remove([value.path]);
    setPreview(null);
    onChange(null);
  }

  if (value) {
    return (
      <div className="flex items-center gap-3 rounded-[20px] border border-line bg-surface-2 p-2.5">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- local blob preview
          <img src={preview} alt="" className="size-12 rounded-xl object-cover" />
        ) : (
          <span className="grid size-12 place-items-center rounded-xl bg-accent-soft text-accent-ink"><FileText className="size-5" /></span>
        )}
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{value.name}</span>
        <button type="button" onClick={remove} className="grid size-8 place-items-center rounded-full text-muted hover:bg-surface-3 hover:text-danger" aria-label="Remove attachment">
          <X className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => input.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        const f = e.dataTransfer.files[0];
        if (f) upload(f);
      }}
      className={cn(
        "flex w-full flex-col items-center gap-2 rounded-[22px] border-2 border-dashed border-line-strong bg-surface-2 px-4 py-7 text-center transition-colors hover:border-accent",
        drag && "border-accent bg-accent-soft",
      )}
    >
      {busy ? <Spinner className="size-6 text-accent" /> : (
        <span className="flex gap-1 text-muted"><ImageIcon className="size-5" /><Paperclip className="size-5" /></span>
      )}
      <span className="text-sm font-semibold">{busy ? "Uploading…" : "Drop a file or click to upload"}</span>
      <span className="text-xs text-muted">Images, PDF, Word or PowerPoint · up to 4 MB</span>
      <input
        ref={input}
        type="file"
        hidden
        accept={ALLOWED_UPLOAD_TYPES.join(",")}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) upload(f);
          e.target.value = "";
        }}
      />
    </button>
  );
}
