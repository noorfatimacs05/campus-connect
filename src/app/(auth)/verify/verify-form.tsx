"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { RotateCcw } from "@/components/ui/icons";
import { resendVerification, verifyCode } from "@/app/actions/auth";
import { FormError } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

const LENGTH = 6;

/** Six-box OTP entry: auto-advances, supports paste, and auto-submits when complete. */
export function VerifyForm({ email }: { email: string }) {
  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(""));
  const [state, action] = useActionState(async (prev: Awaited<ReturnType<typeof verifyCode>> | null, fd: FormData) => {
    const result = await verifyCode(prev, fd);
    if (!result.ok) setDigits(Array(LENGTH).fill("")); // clear the boxes so a new code can be typed
    return result;
  }, null);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const formRef = useRef<HTMLFormElement>(null);
  const [cooldown, setCooldown] = useState(45);
  const [resending, startResend] = useTransition();

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const code = digits.join("");
  useEffect(() => {
    if (code.length === LENGTH) formRef.current?.requestSubmit();
  }, [code]);

  useEffect(() => {
    if (state && !state.ok) inputs.current[0]?.focus();
  }, [state]);

  function fill(from: number, text: string) {
    const chars = text.replace(/\D/g, "").slice(0, LENGTH - from).split("");
    if (!chars.length) return;
    setDigits((d) => {
      const next = [...d];
      chars.forEach((c, i) => (next[from + i] = c));
      return next;
    });
    inputs.current[Math.min(from + chars.length, LENGTH - 1)]?.focus();
  }

  return (
    <form ref={formRef} action={action} className="space-y-5">
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="token" value={code} />
      <FormError message={state && !state.ok ? state.error : null} />

      <div className="flex justify-between gap-2" role="group" aria-label="Verification code">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => {
              inputs.current[i] = el;
            }}
            value={d}
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            autoFocus={i === 0}
            maxLength={LENGTH}
            aria-label={`Digit ${i + 1}`}
            className={cn("field h-14 w-full max-w-14 p-0 text-center font-mono text-2xl font-bold", d && "border-accent bg-surface")}
            onChange={(e) => {
              const v = e.target.value;
              if (v.length > 1) return fill(i, v);
              setDigits((prev) => prev.map((x, j) => (j === i ? v.replace(/\D/g, "") : x)));
              if (/\d/.test(v)) inputs.current[i + 1]?.focus();
            }}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !digits[i]) inputs.current[i - 1]?.focus();
              if (e.key === "ArrowLeft") inputs.current[i - 1]?.focus();
              if (e.key === "ArrowRight") inputs.current[i + 1]?.focus();
            }}
            onPaste={(e) => {
              e.preventDefault();
              fill(i, e.clipboardData.getData("text"));
            }}
          />
        ))}
      </div>

      <SubmitButton size="lg" className="w-full" disabled={code.length < LENGTH} pendingText="Verifying…">Verify email</SubmitButton>

      <div className="flex items-center justify-center gap-1.5 text-sm text-muted">
        Didn&apos;t get it?
        <button
          type="button"
          disabled={cooldown > 0 || resending}
          onClick={() =>
            startResend(async () => {
              const r = await resendVerification(email);
              if (r.ok) {
                toast.success(r.message);
                setCooldown(60);
              } else toast.error(r.error);
            })
          }
          className="inline-flex items-center gap-1 font-semibold text-ink hover:underline disabled:cursor-not-allowed disabled:font-medium disabled:text-faint disabled:no-underline"
        >
          {resending ? <Spinner className="size-3.5" /> : <RotateCcw className="size-3.5" />}
          {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
        </button>
      </div>
    </form>
  );
}
