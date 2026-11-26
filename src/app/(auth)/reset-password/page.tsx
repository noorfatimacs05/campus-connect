"use client";

import { useActionState } from "react";
import { updatePassword } from "@/app/actions/auth";
import { Field, FormError } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { SubmitButton } from "@/components/ui/submit-button";

export default function ResetPasswordPage() {
  const [state, action] = useActionState(updatePassword, null);
  const errors = state && !state.ok ? state.fieldErrors ?? {} : {};

  return (
    <>
      <h1 className="font-display text-[34px] leading-tight font-bold tracking-tight">Choose a new password</h1>
      <p className="mt-2 mb-8 text-muted">Make it something you haven&apos;t used before.</p>
      <form action={action} className="space-y-4">
        <FormError message={state && !state.ok && !state.fieldErrors ? state.error : null} />
        <Field label="New password" htmlFor="password" error={errors.password}>
          <PasswordInput id="password" name="password" autoComplete="new-password" required autoFocus showStrength />
        </Field>
        <Field label="Confirm password" htmlFor="confirm" error={errors.confirm}>
          <PasswordInput id="confirm" name="confirm" autoComplete="new-password" required />
        </Field>
        <SubmitButton size="lg" className="w-full" pendingText="Saving…">Update password</SubmitButton>
      </form>
    </>
  );
}
