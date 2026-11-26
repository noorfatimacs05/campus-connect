"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { updateProfile } from "@/app/actions/department";
import { Field } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { ThemeToggle } from "@/components/shell/theme-toggle";

export function ProfileForm({ name, bio, email }: { name: string; bio: string; email: string }) {
  const [state, action] = useActionState(updateProfile, null);
  const [bioText, setBio] = useState(bio);
  const errors = state && !state.ok ? state.fieldErrors ?? {} : {};

  useEffect(() => {
    if (state?.ok) toast.success(state.message);
    else if (state && !state.fieldErrors) toast.error(state.error);
  }, [state]);

  return (
    <form action={action} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Full name" htmlFor="full_name" error={errors.full_name}>
          <input id="full_name" name="full_name" defaultValue={name} className="field" />
        </Field>
        <Field label="Email" htmlFor="email" hint="Verified · used for sign-in and notifications">
          <input id="email" value={email} disabled className="field opacity-70" />
        </Field>
      </div>
      <Field label="Bio" htmlFor="bio" optional error={errors.bio} counter={<span className="text-xs text-faint tabular-nums">{bioText.length}/200</span>}>
        <textarea id="bio" name="bio" value={bioText} onChange={(e) => setBio(e.target.value)} rows={3} maxLength={200} className="field resize-none" placeholder="Semester, interests, what you're building…" />
      </Field>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <span className="flex items-center gap-3 text-sm text-ink-2">Appearance <ThemeToggle /></span>
        <SubmitButton pendingText="Saving…">Save profile</SubmitButton>
      </div>
    </form>
  );
}
