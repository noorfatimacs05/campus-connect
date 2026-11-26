"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { emailEnabled, sendPasswordResetEmail, sendVerificationEmail, sendWelcomeEmail, siteUrl } from "@/lib/email";
import { ROLL_NUMBER_REGEX } from "@/lib/constants";
import type { ActionResult } from "@/lib/types";

const signUpSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name").max(60, "Name is too long"),
  roll_number: z
    .string()
    .trim()
    .transform((s) => s.toUpperCase())
    .pipe(z.string().regex(ROLL_NUMBER_REGEX, "Use your CS roll number, e.g. FA23-BCS-001")),
  email: z.email("Enter a valid email").transform((s) => s.toLowerCase()),
  password: z.string().min(8, "Use at least 8 characters").max(72, "Password is too long"),
});

function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0]);
    out[key] ??= issue.message;
  }
  return out;
}

/** Branded emails go out through Resend when both keys are configured. */
const resendConfigured = () => emailEnabled() && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);

function confirmUrl(tokenHash: string, type: string, next: string) {
  return `${siteUrl}/auth/confirm?token_hash=${tokenHash}&type=${type}&next=${encodeURIComponent(next)}`;
}

export async function signUp(_: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const { full_name, roll_number, email, password } = parsed.data;

  const admin = createAdminClient();
  if (admin) {
    const { data: taken } = await admin.from("profiles").select("id").eq("roll_number", roll_number).maybeSingle();
    if (taken) return { ok: false, error: "That roll number already has an account.", fieldErrors: { roll_number: "Already registered — try signing in" } };
  }

  if (admin && resendConfigured()) {
    const { data, error } = await admin.auth.admin.generateLink({
      type: "signup",
      email,
      password,
      options: { data: { full_name, roll_number } },
    });
    if (error) return { ok: false, ...mapAuthError(error.message) };
    const sent = await sendVerificationEmail(
      email,
      full_name,
      confirmUrl(data.properties.hashed_token, "signup", "/home?welcome=1"),
      data.properties.email_otp,
    );
    if (!sent.ok) return { ok: false, error: `Account created, but we couldn't send the email: ${sent.error}` };
  } else {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name, roll_number }, emailRedirectTo: `${siteUrl}/auth/confirm?next=/home?welcome=1` },
    });
    if (error) return { ok: false, ...mapAuthError(error.message) };
    if (data.session) redirect("/home?welcome=1");
  }

  redirect(`/verify?email=${encodeURIComponent(email)}`);
}

function mapAuthError(message: string): { error: string; fieldErrors?: Record<string, string> } {
  const m = message.toLowerCase();
  if (m.includes("already") && m.includes("registered")) return { error: "An account with this email already exists.", fieldErrors: { email: "Already registered — try signing in" } };
  if (m.includes("database error")) return { error: "That roll number is already registered or invalid.", fieldErrors: { roll_number: "Already registered or invalid" } };
  if (m.includes("email address") && m.includes("invalid")) return { error: "That email address isn't accepted.", fieldErrors: { email: "Use a real, deliverable email address" } };
  if (m.includes("sending") && m.includes("email")) return { error: "We couldn't send the verification email. Email delivery isn't configured yet — ask an admin." };
  if (m.includes("rate limit")) return { error: "Too many attempts. Please wait a minute and try again." };
  if (m.includes("password")) return { error: message, fieldErrors: { password: message } };
  return { error: message };
}

export async function signIn(_: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/home");
  if (!email || !password) return { ok: false, error: "Enter your email and password." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.message.toLowerCase().includes("not confirmed")) {
      await resendVerificationInternal(email);
      redirect(`/verify?email=${encodeURIComponent(email)}&resent=1`);
    }
    return { ok: false, error: "That email and password don't match." };
  }
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/home");
}

export async function verifyCode(_: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const token = String(formData.get("token") ?? "").replace(/\D/g, "");
  if (token.length < 6) return { ok: false, error: "Enter the full code from your email." };

  const supabase = await createClient();
  let verified = false;
  for (const type of ["signup", "email"] as const) {
    const { error } = await supabase.auth.verifyOtp({ email, token, type });
    if (!error) {
      verified = true;
      break;
    }
  }
  if (!verified) return { ok: false, error: "That code is invalid or has expired. Request a new one below." };

  const { data } = await supabase.auth.getUser();
  const name = (data.user?.user_metadata?.full_name as string) ?? "there";
  if (emailEnabled()) void sendWelcomeEmail(email, name);
  redirect("/home?welcome=1");
}

async function resendVerificationInternal(email: string) {
  const admin = createAdminClient();
  if (admin && resendConfigured()) {
    const { data, error } = await admin.auth.admin.generateLink({ type: "magiclink", email });
    if (error) return { ok: false as const, error: error.message };
    const name = (data.user.user_metadata?.full_name as string) ?? "there";
    return sendVerificationEmail(email, name, confirmUrl(data.properties.hashed_token, "magiclink", "/home?welcome=1"), data.properties.email_otp);
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({ type: "signup", email, options: { emailRedirectTo: `${siteUrl}/auth/confirm?next=/home` } });
  return error ? { ok: false as const, error: error.message } : { ok: true as const };
}

export async function resendVerification(email: string): Promise<ActionResult> {
  if (!z.email().safeParse(email).success) return { ok: false, error: "Invalid email address." };
  const result = await resendVerificationInternal(email.toLowerCase());
  return result.ok ? { ok: true, message: "A fresh code is on its way." } : { ok: false, error: mapAuthError(result.error).error };
}

export async function requestPasswordReset(_: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!z.email().safeParse(email).success) return { ok: false, error: "Enter a valid email.", fieldErrors: { email: "Enter a valid email" } };

  const admin = createAdminClient();
  if (admin && resendConfigured()) {
    const { data, error } = await admin.auth.admin.generateLink({ type: "recovery", email });
    // Same response whether or not the account exists, so emails can't be enumerated.
    if (!error) await sendPasswordResetEmail(email, confirmUrl(data.properties.hashed_token, "recovery", "/reset-password"));
  } else {
    const supabase = await createClient();
    await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${siteUrl}/auth/confirm?next=/reset-password` });
  }
  return { ok: true, message: "If an account exists for that email, a reset link is on its way." };
}

export async function updatePassword(_: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 8) return { ok: false, error: "Use at least 8 characters.", fieldErrors: { password: "Use at least 8 characters" } };
  if (password !== confirm) return { ok: false, error: "Passwords don't match.", fieldErrors: { confirm: "Passwords don't match" } };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { ok: false, error: error.message };
  redirect("/home?reset=1");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
