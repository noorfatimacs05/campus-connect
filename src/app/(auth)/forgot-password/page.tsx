"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowLeft, MailCheck } from "@/components/ui/icons";
import { requestPasswordReset } from "@/app/actions/auth";
import { Field, FormError } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";

export default function ForgotPasswordPage() {
  const [state, action] = useActionState(requestPasswordReset, null);

  if (state?.ok) {
    return (
      <div className="animate-fade-up">
        <span className="mb-6 grid size-14 place-items-center rounded-2xl bg-success-soft text-success"><MailCheck className="size-7" /></span>
        <h1 className="font-display text-[34px] leading-tight font-bold tracking-tight">Check your email</h1>
        <p className="mt-2 text-muted">{state.message}</p>
        <Link href="/login" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"><ArrowLeft className="size-4" /> Back to sign in</Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="font-display text-[34px] leading-tight font-bold tracking-tight">Forgot your password?</h1>
      <p className="mt-2 mb-8 text-muted">Enter your email and we&apos;ll send you a link to reset it.</p>
      <form action={action} className="space-y-4" noValidate>
        <FormError message={state && !state.ok && !state.fieldErrors ? state.error : null} />
        <Field label="Email" htmlFor="email" error={state && !state.ok ? state.fieldErrors?.email : undefined}>
          <input id="email" name="email" type="email" autoComplete="email" required autoFocus className="field" placeholder="you@example.com" aria-invalid={!!(state && !state.ok && state.fieldErrors?.email)} />
        </Field>
        <SubmitButton size="lg" className="w-full" pendingText="Sending…">Send reset link</SubmitButton>
      </form>
      <Link href="/login" className="mt-8 inline-flex items-center gap-1.5 self-center text-sm font-semibold text-muted hover:text-ink"><ArrowLeft className="size-4" /> Back to sign in</Link>
    </>
  );
}
