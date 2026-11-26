"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { signIn } from "@/app/actions/auth";
import { Field, FormError } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { SubmitButton } from "@/components/ui/submit-button";

export function LoginForm({ next, linkError }: { next: string; linkError: boolean }) {
  const [state, action] = useActionState(signIn, null);
  const [email, setEmail] = useState("");

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <FormError message={state && !state.ok ? state.error : linkError ? "That link is invalid or has expired. Sign in, or request a new one." : null} />
      <Field label="University email" htmlFor="email">
        <input id="email" name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required autoFocus className="field" placeholder="you@example.com" />
      </Field>
      <Field
        label="Password"
        htmlFor="password"
        counter={<Link href="/forgot-password" className="text-[13px] font-medium text-accent-ink hover:underline">Forgot?</Link>}
      >
        <PasswordInput id="password" name="password" autoComplete="current-password" required placeholder="••••••••" />
      </Field>
      <SubmitButton size="lg" className="w-full" pendingText="Signing in…">Sign in</SubmitButton>
    </form>
  );
}
