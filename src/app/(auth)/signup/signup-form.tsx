"use client";

import { useActionState, useState } from "react";
import { ArrowLeft } from "@/components/ui/icons";
import { signUp } from "@/app/actions/auth";
import { Field, FormError } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { SubmitButton } from "@/components/ui/submit-button";
import { Button } from "@/components/ui/button";
import { ROLL_NUMBER_REGEX } from "@/lib/constants";
import { cn } from "@/lib/utils";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Two short steps: email + password first, then name + roll number.
 * The account is created on the final submit, so nothing is half-saved if a student leaves midway.
 */
export function SignupForm() {
  const [state, action] = useActionState(signUp, null);
  const [values, setValues] = useState({ full_name: "", roll_number: "", email: "", password: "" });
  const [step, setStep] = useState<1 | 2>(1);
  const [local, setLocal] = useState<Record<string, string>>({});
  // The server result we've already acted on, so a stale email error doesn't keep pulling the user back.
  const [handled, setHandled] = useState<typeof state>(null);

  const set = (k: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [k]: k === "roll_number" ? e.target.value.toUpperCase() : e.target.value }));
    setLocal((l) => ({ ...l, [k]: "" }));
  };

  const server = state && !state.ok ? state.fieldErrors ?? {} : {};
  const accountError = state !== handled && (server.email || server.password);
  const current = accountError ? 1 : step;
  const errors = { ...server, ...Object.fromEntries(Object.entries(local).filter(([, v]) => v)) };

  function next() {
    const e: Record<string, string> = {};
    if (!EMAIL.test(values.email.trim())) e.email = "Enter a valid email";
    if (values.password.length < 8) e.password = "Use at least 8 characters";
    setLocal(e);
    if (Object.keys(e).length) return;
    setHandled(state);
    setStep(2);
  }

  return (
    <form
      action={action}
      className="space-y-4"
      noValidate
      onSubmit={(e) => {
        if (current === 1) {
          e.preventDefault();
          next();
          return;
        }
        const errs: Record<string, string> = {};
        if (values.full_name.trim().length < 2) errs.full_name = "Enter your full name";
        if (!ROLL_NUMBER_REGEX.test(values.roll_number.trim())) errs.roll_number = "Use your CS roll number, e.g. FA23-BCS-001";
        if (Object.keys(errs).length) {
          e.preventDefault();
          setLocal(errs);
        }
      }}
    >
      {/* Progress */}
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1.5">
          <span className="h-1.5 flex-1 rounded-full bg-[image:var(--grad-brand)]" />
          <span className={cn("h-1.5 flex-1 rounded-full transition-colors duration-300", current === 2 ? "bg-[image:var(--grad-brand)]" : "bg-surface-3")} />
        </div>
        <span className="text-xs font-semibold text-muted tabular-nums">{current === 1 ? "Account" : "About you"} · {current}/2</span>
      </div>

      <FormError message={state && !state.ok && !state.fieldErrors ? state.error : null} />

      {current === 1 ? (
        <div key="account" className="space-y-4 animate-fade-up">
          <Field label="Email" htmlFor="email" error={errors.email}>
            <input id="email" name="email" type="email" value={values.email} onChange={set("email")} autoComplete="email" required autoFocus className="field" placeholder="you@example.com" aria-invalid={!!errors.email} />
          </Field>
          <Field label="Password" htmlFor="password" error={errors.password}>
            <PasswordInput id="password" name="password" value={values.password} onChange={set("password")} autoComplete="new-password" required minLength={8} placeholder="At least 8 characters" showStrength aria-invalid={!!errors.password} />
          </Field>
          <input type="hidden" name="full_name" value={values.full_name} />
          <input type="hidden" name="roll_number" value={values.roll_number} />
          <Button type="submit" size="lg" className="w-full">Continue</Button>
        </div>
      ) : (
        <div key="profile" className="space-y-4 animate-fade-up">
          <Field label="Full name" htmlFor="full_name" error={errors.full_name}>
            <input id="full_name" name="full_name" value={values.full_name} onChange={set("full_name")} autoComplete="name" required autoFocus className="field" placeholder="Ayesha Khan" aria-invalid={!!errors.full_name} />
          </Field>
          <Field label="CS roll number" htmlFor="roll_number" error={errors.roll_number}>
            <input id="roll_number" name="roll_number" value={values.roll_number} onChange={set("roll_number")} required className="field font-mono placeholder:font-sans" placeholder="FA23-BCS-001" aria-invalid={!!errors.roll_number} />
          </Field>
          <input type="hidden" name="email" value={values.email} />
          <input type="hidden" name="password" value={values.password} />
          <div className="flex gap-2">
            <Button type="button" variant="secondary" size="lg" onClick={() => setStep(1)} aria-label="Back to email and password">
              <ArrowLeft />
            </Button>
            <SubmitButton size="lg" className="flex-1" pendingText="Creating your account…">Create account</SubmitButton>
          </div>
        </div>
      )}
    </form>
  );
}
