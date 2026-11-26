import "server-only";
import { Resend } from "resend";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const FROM = process.env.EMAIL_FROM ?? "Campus Connect <onboarding@resend.dev>";

export const emailEnabled = () => Boolean(process.env.RESEND_API_KEY);

let client: Resend | null = null;
function resend() {
  if (!process.env.RESEND_API_KEY) return null;
  client ??= new Resend(process.env.RESEND_API_KEY);
  return client;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** One branded, email-client-safe layout (tables + inline styles) for every message. */
function layout({ preheader, heading, body, cta, code, footer }: {
  preheader: string;
  heading: string;
  body: string;
  cta?: { label: string; url: string };
  code?: string;
  footer?: string;
}) {
  return `<!doctype html><html><body style="margin:0;background:#f6f6f8;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#111114">
<span style="display:none;opacity:0;max-height:0;overflow:hidden">${esc(preheader)}</span>
<table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px"><tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:24px;overflow:hidden;border:1px solid #ececf0">
<tr><td style="padding:28px 32px 0">
  <table cellpadding="0" cellspacing="0"><tr>
    <td style="width:36px;height:36px;vertical-align:middle"><img src="${SITE}/brand/logo-mark.png" width="36" height="36" alt="Campus Connect" style="display:block;border:0;border-radius:11px"></td>
    <td style="padding-left:10px;font-weight:700;font-size:15px">Campus <span style="color:#2f6bff">Connect</span></td>
  </tr></table>
</td></tr>
<tr><td style="padding:28px 32px 8px">
  <h1 style="margin:0 0 12px;font-size:24px;line-height:1.25;letter-spacing:-0.02em">${esc(heading)}</h1>
  <div style="font-size:15px;line-height:1.6;color:#4a4a55">${body}</div>
</td></tr>
${code ? `<tr><td style="padding:12px 32px"><div style="background:#f1efff;border-radius:16px;padding:18px;text-align:center;font-size:32px;font-weight:800;letter-spacing:10px;color:#3b2fd1;font-family:SFMono-Regular,Menlo,monospace">${esc(code)}</div></td></tr>` : ""}
${cta ? `<tr><td style="padding:16px 32px 8px"><a href="${esc(cta.url)}" style="display:inline-block;background:#111114;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:14px 22px;border-radius:14px">${esc(cta.label)} &rarr;</a></td></tr>` : ""}
<tr><td style="padding:24px 32px 28px;font-size:12px;line-height:1.6;color:#8a8a95">${footer ?? "You're receiving this because you have a Campus Connect account at the CS Department."}</td></tr>
</table>
<p style="font-size:12px;color:#a3a3ad;margin-top:16px">CS Department · Campus Connect</p>
</td></tr></table></body></html>`;
}

async function send(to: string | string[], subject: string, html: string) {
  const r = resend();
  if (!r) return { ok: false as const, error: "Email is not configured" };
  const { error } = await r.emails.send({ from: FROM, to, subject, html });
  if (error) {
    console.error("[email]", subject, error.message);
    return { ok: false as const, error: error.message };
  }
  return { ok: true as const };
}

export function sendVerificationEmail(to: string, name: string, url: string, code?: string) {
  return send(
    to,
    code ? `${code} is your Campus Connect code` : "Verify your Campus Connect email",
    layout({
      preheader: "Confirm your email to join your department's community.",
      heading: `Welcome aboard, ${name.split(" ")[0]} 👋`,
      body: code
        ? "Enter this code on the verification screen, or tap the button to confirm your email in one click. It expires in 1 hour."
        : "Tap the button to confirm your email and finish setting up your account. The link expires in 1 hour.",
      code,
      cta: { label: "Verify my email", url },
      footer: "Didn't sign up? You can safely ignore this email — no account will be activated.",
    }),
  );
}

export function sendPasswordResetEmail(to: string, url: string) {
  return send(
    to,
    "Reset your Campus Connect password",
    layout({
      preheader: "Choose a new password for your account.",
      heading: "Reset your password",
      body: "Someone (hopefully you) asked to reset your password. Tap below to choose a new one. This link expires in 1 hour.",
      cta: { label: "Choose a new password", url },
      footer: "If you didn't request this, ignore this email — your password stays the same.",
    }),
  );
}

export function sendWelcomeEmail(to: string, name: string) {
  return send(
    to,
    "You're in — welcome to Campus Connect",
    layout({
      preheader: "Your email is verified. Here's where to start.",
      heading: `You're verified, ${name.split(" ")[0]}!`,
      body: "Start by joining a few clubs so your home feed fills up, check the event calendar, and keep an eye on official announcements from the department.",
      cta: { label: "Explore clubs", url: `${SITE}/clubs` },
    }),
  );
}

/**
 * Generic notification email (request reviews, moderator roles, announcements, events).
 * Each recipient gets their own message (no exposed address lists), sent in batches of 100.
 */
export async function sendNotificationEmail(to: string[], subject: string, heading: string, bodyText: string, path: string, ctaLabel = "Open Campus Connect") {
  const r = resend();
  if (!r || !to.length) return;
  const html = layout({ preheader: bodyText.slice(0, 90), heading, body: esc(bodyText).replace(/\n/g, "<br>"), cta: { label: ctaLabel, url: `${SITE}${path}` } });
  for (let i = 0; i < to.length; i += 100) {
    const chunk = to.slice(i, i + 100).map((address) => ({ from: FROM, to: address, subject, html }));
    const { error } = await r.batch.send(chunk);
    if (error) console.error("[email] batch", subject, error.message);
  }
}

export const siteUrl = SITE;
