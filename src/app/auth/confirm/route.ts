import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { emailEnabled, sendWelcomeEmail } from "@/lib/email";

/**
 * Landing point for every email link: verification, magic link and password recovery.
 * Handles both our Resend links (token_hash) and Supabase's default PKCE links (code).
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const rawNext = searchParams.get("next") ?? "/home";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/home";

  const supabase = await createClient();
  let ok = false;

  if (tokenHash && type) {
    const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    ok = !error;
    if (ok && (type === "signup" || type === "magiclink") && emailEnabled() && data.user?.email) {
      void sendWelcomeEmail(data.user.email, (data.user.user_metadata?.full_name as string) ?? "there");
    }
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
  }

  if (ok) return NextResponse.redirect(new URL(next, origin));
  return NextResponse.redirect(new URL("/login?error=link", origin));
}
