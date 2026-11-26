"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import { saveAnnouncement } from "@/app/actions/department";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Field, FormError } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { UploadField, type Uploaded } from "@/components/upload-field";
import { ANNOUNCEMENT_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Announcement } from "@/lib/types";

/** Admin-only dialog to publish or edit an official announcement (text, link, attachment). */
export function AnnouncementDialog({ trigger, userId, existing }: { trigger: ReactNode; userId: string; existing?: Announcement }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(existing?.title ?? "");
  const [body, setBody] = useState(existing?.body ?? "");
  const [category, setCategory] = useState(existing?.category ?? "general");
  const [link, setLink] = useState(existing?.link_url ?? "");
  const [file, setFile] = useState<Uploaded>(existing?.attachment_path ? { path: existing.attachment_path, name: existing.attachment_name ?? "Attachment" } : null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const r = await saveAnnouncement(existing?.id ?? null, {
        title, body, category, link_url: link, attachment_path: file?.path ?? "", attachment_name: file?.name ?? "",
      });
      if (!r.ok) {
        setErrors(r.fieldErrors ?? {});
        setFormError(r.fieldErrors ? null : r.error);
        return;
      }
      toast.success(r.message, { description: existing ? undefined : "Every student has been notified." });
      setOpen(false);
      if (!existing) {
        setTitle(""); setBody(""); setLink(""); setFile(null); setCategory("general");
      }
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent title={existing ? "Edit announcement" : "New announcement"} description="Official announcements are visible to every student, with the date and time they were published." wide>
        <form onSubmit={submit} className="space-y-4">
          <FormError message={formError} />
          <div>
            <p className="mb-2 text-[13px] font-semibold text-ink-2">Category</p>
            <div className="flex flex-wrap gap-1.5">
              {ANNOUNCEMENT_CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setCategory(c.value)}
                  aria-pressed={category === c.value}
                  className={cn("h-8 rounded-full border px-3 text-[13px] font-semibold transition-colors", category === c.value ? "border-ink bg-ink text-bg" : "border-line text-muted hover:text-ink")}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          <Field label="Title" htmlFor="a-title" error={errors.title}>
            <input id="a-title" value={title} onChange={(e) => setTitle(e.target.value)} className="field font-semibold" placeholder="e.g. Midterm exam schedule published" autoFocus />
          </Field>
          <Field label="Message" htmlFor="a-body" error={errors.body}>
            <textarea id="a-body" value={body} onChange={(e) => setBody(e.target.value)} rows={6} className="field resize-y" placeholder="Write the full announcement…" />
          </Field>
          <Field label="Link" htmlFor="a-link" optional error={errors.link_url}>
            <input id="a-link" value={link} onChange={(e) => setLink(e.target.value)} className="field" placeholder="https://" />
          </Field>
          <div>
            <p className="mb-2 text-[13px] font-semibold text-ink-2">Attachment <span className="font-normal text-faint">optional</span></p>
            <UploadField userId={userId} value={file} onChange={setFile} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="accent" disabled={pending}>{pending && <Spinner />} {existing ? "Save changes" : "Publish"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
