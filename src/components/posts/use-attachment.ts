"use client";

import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { ALLOWED_UPLOAD_TYPES, MAX_UPLOAD_BYTES } from "@/lib/constants";

export type AttachmentState = {
  name: string;
  kind: "image" | "file";
  /** Local blob URL for an instant preview while the upload runs. */
  preview: string | null;
  /** Storage path once uploaded; null while uploading. */
  path: string | null;
  size: number;
} | null;

const COMPRESSIBLE = ["image/jpeg", "image/png", "image/webp"];

/** Shrinks large photos in the browser (max 2000px, JPEG/WebP ~0.85) so phone pictures fit the 4 MB limit. */
async function compressImage(file: File): Promise<File> {
  if (!COMPRESSIBLE.includes(file.type) || file.size < 900 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const type = file.type === "image/png" ? "image/webp" : "image/jpeg";
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, type, 0.85));
    if (!blob || blob.size >= file.size) return file;
    const ext = type === "image/webp" ? "webp" : "jpg";
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + `.${ext}`, { type });
  } catch {
    return file;
  }
}

/**
 * One attachment per post. Uploads go straight from the browser to Supabase Storage
 * under the user's own folder (a storage RLS policy enforces that).
 */
export function useAttachment(userId: string) {
  const [state, setState] = useState<AttachmentState>(null);
  const current = useRef<AttachmentState>(null);
  const token = useRef(0);

  const set = useCallback((s: AttachmentState) => {
    current.current = s;
    setState(s);
  }, []);

  const clear = useCallback(async () => {
    const prev = current.current;
    token.current++;
    set(null);
    if (prev?.preview) URL.revokeObjectURL(prev.preview);
    if (prev?.path) await createClient().storage.from("attachments").remove([prev.path]);
  }, [set]);

  const attach = useCallback(
    async (raw: File) => {
      if (!ALLOWED_UPLOAD_TYPES.includes(raw.type)) {
        toast.error("That file type isn't supported. Try an image, PDF, Word or PowerPoint file.");
        return;
      }
      const isImage = raw.type.startsWith("image/");
      const file = isImage ? await compressImage(raw) : raw;
      if (file.size > MAX_UPLOAD_BYTES) {
        toast.error(isImage ? "That image is too large even after compressing. Try a smaller one." : "Files must be under 4 MB.");
        return;
      }
      await clear();
      const my = ++token.current;
      const preview = isImage ? URL.createObjectURL(file) : null;
      set({ name: file.name, kind: isImage ? "image" : "file", preview, path: null, size: file.size });

      const safeName = file.name.replace(/[^\w.\-]+/g, "_").slice(-80);
      const path = `${userId}/${crypto.randomUUID()}-${safeName}`;
      const { error } = await createClient().storage.from("attachments").upload(path, file, { contentType: file.type });
      if (my !== token.current) {
        // Replaced or removed while uploading: drop the orphan.
        if (!error) await createClient().storage.from("attachments").remove([path]);
        return;
      }
      if (error) {
        toast.error(`Upload failed: ${error.message}`);
        if (preview) URL.revokeObjectURL(preview);
        set(null);
        return;
      }
      set({ ...current.current!, path });
    },
    [userId, clear, set],
  );

  return { attachment: state, attach, clear, uploading: !!state && !state.path };
}

export function formatBytes(n: number) {
  return n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;
}
