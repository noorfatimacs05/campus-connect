"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import { saveEvent } from "@/app/actions/department";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Field, FormError } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { EVENT_CATEGORIES } from "@/lib/constants";
import { cn, toLocalInput } from "@/lib/utils";
import { CATEGORY_TONE } from "@/components/events/event-tile";
import type { EventRow } from "@/lib/types";

/** Admin dialog to create or update an event: title, description, date, time, venue (+ category, end time). */
export function EventDialog({ trigger, existing, defaultDate }: { trigger: ReactNode; existing?: EventRow; defaultDate?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const init = () => ({
    title: existing?.title ?? "",
    description: existing?.description ?? "",
    venue: existing?.venue ?? "",
    category: existing?.category ?? "general",
    starts_at: existing ? toLocalInput(existing.starts_at) : defaultDate ? `${defaultDate}T10:00` : "",
    ends_at: existing?.ends_at ? toLocalInput(existing.ends_at) : "",
  });
  const [form, setForm] = useState(init);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const r = await saveEvent(existing?.id ?? null, form);
      if (!r.ok) {
        setErrors(r.fieldErrors ?? {});
        setFormError(r.fieldErrors ? null : r.error);
        return;
      }
      toast.success(r.message);
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) {
          setForm(init());
          setErrors({});
          setFormError(null);
        }
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent title={existing ? "Edit event" : "New event"} description="Students are notified when a new event is added." wide>
        <form onSubmit={submit} className="space-y-4">
          <FormError message={formError} />
          <div>
            <p className="mb-2 text-[13px] font-semibold text-ink-2">Category</p>
            <div className="flex flex-wrap gap-1.5">
              {EVENT_CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, category: c.value }))}
                  aria-pressed={form.category === c.value}
                  className={cn("h-8 rounded-full px-3 text-[13px] font-semibold transition-all", form.category !== c.value && "opacity-60 hover:opacity-100")}
                  style={{ background: `var(--c-${CATEGORY_TONE[c.value]})`, color: `var(--c-${CATEGORY_TONE[c.value]}-fg)`, outline: form.category === c.value ? "2px solid currentColor" : undefined, outlineOffset: 1 }}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          <Field label="Title" htmlFor="e-title" error={errors.title}>
            <input id="e-title" value={form.title} onChange={set("title")} className="field font-semibold" placeholder="e.g. Speed Programming Contest" autoFocus />
          </Field>
          <Field label="Description" htmlFor="e-desc" error={errors.description}>
            <textarea id="e-desc" value={form.description} onChange={set("description")} rows={4} className="field resize-y" placeholder="What's happening and who should come?" />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Starts" htmlFor="e-start" error={errors.starts_at}>
              <input id="e-start" type="datetime-local" value={form.starts_at} onChange={set("starts_at")} className="field" />
            </Field>
            <Field label="Ends" htmlFor="e-end" optional error={errors.ends_at}>
              <input id="e-end" type="datetime-local" value={form.ends_at} min={form.starts_at} onChange={set("ends_at")} className="field" />
            </Field>
          </div>
          <Field label="Venue" htmlFor="e-venue" error={errors.venue}>
            <input id="e-venue" value={form.venue} onChange={set("venue")} className="field" placeholder="e.g. Seminar Hall, CS Block" />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="accent" disabled={pending}>{pending && <Spinner />} {existing ? "Save changes" : "Create event"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
