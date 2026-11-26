"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Users } from "@/components/ui/icons";
import { requestClub } from "@/app/actions/clubs";
import { Field, FormError } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { ClubIcon } from "@/components/ui/club-icon";
import { CLUB_ORB, Orbs } from "@/components/ui/orbs";
import { buttonClass } from "@/components/ui/button";
import { AppearancePicker } from "@/components/clubs/appearance-picker";
import { cn } from "@/lib/utils";

export default function RequestClubPage() {
  const router = useRouter();
  const [state, action] = useActionState(requestClub, null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [reason, setReason] = useState("");
  const [icon, setIcon] = useState("star");
  const [color, setColor] = useState("lavender");
  const errors = state && !state.ok ? state.fieldErrors ?? {} : {};

  useEffect(() => {
    if (state?.ok) {
      toast.success(state.message, { description: "You'll get a notification when it's reviewed." });
      router.push("/clubs/requests");
    }
  }, [state, router]);

  const count = (v: string, max: number) => <span className={cn("text-xs tabular-nums", v.length > max ? "text-danger" : "text-faint")}>{v.length}/{max}</span>;

  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/clubs" className="glass-btn mb-5 inline-flex h-9 items-center gap-1.5 rounded-full pr-4 pl-3 text-sm font-semibold text-ink-2 transition-colors hover:text-ink"><ArrowLeft className="size-4" /> Clubs</Link>
      <h1 className="font-display text-[36px] leading-tight font-extrabold">Request a new club</h1>
      <p className="mt-1.5 mb-8 max-w-xl text-muted">Pitch it to the admins (HOD, Head CR & Head GR). If approved, the club goes live and you become its first member.</p>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_340px]">
        <form action={action} className="card space-y-5 p-5 sm:p-7">
          <FormError message={state && !state.ok && !state.fieldErrors ? state.error : null} />
          <input type="hidden" name="icon" value={icon} />
          <input type="hidden" name="color" value={color} />
          <Field label="Club name" htmlFor="name" error={errors.name} counter={count(name, 50)}>
            <input id="name" name="name" value={name} onChange={(e) => setName(e.target.value)} className="field" placeholder="e.g. Competitive Programming" aria-invalid={!!errors.name} autoFocus />
          </Field>
          <Field label="What's it about?" htmlFor="description" error={errors.description} counter={count(description, 300)}>
            <textarea id="description" name="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="field resize-none" placeholder="A one-or-two sentence description students will see." aria-invalid={!!errors.description} />
          </Field>
          <Field label="Why should it exist?" htmlFor="reason" error={errors.reason} hint="Only admins see this. Mention interest, plans or a faculty advisor." counter={count(reason, 500)}>
            <textarea id="reason" name="reason" value={reason} onChange={(e) => setReason(e.target.value)} rows={4} className="field resize-none" placeholder="Who is it for, and what will members do?" aria-invalid={!!errors.reason} />
          </Field>
          <AppearancePicker icon={icon} color={color} onIcon={setIcon} onColor={setColor} />
          <div className="flex justify-end border-t border-line pt-5">
            <SubmitButton variant="accent" pendingText="Sending…">Send request</SubmitButton>
          </div>
        </form>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <p className="label-eyebrow mb-3 px-1">Live preview</p>
          <div className="relative isolate">
            <Orbs preset="pair" tone={CLUB_ORB[color]} />
            <div className="card relative overflow-hidden p-5">
              <div className="flex items-start justify-between">
                <ClubIcon icon={icon} color={color} size={56} />
                <span className={buttonClass("primary", "sm")}>Join</span>
              </div>
              <h3 className="mt-5 font-display text-xl font-bold break-words">{name || "Your club name"}</h3>
              <p className="mt-1 text-sm break-words text-muted">{description || "Your description will appear here."}</p>
              <p className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-surface-3 px-2.5 py-1 text-xs font-semibold text-muted"><Users className="size-3.5" /> 1 member · you</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
