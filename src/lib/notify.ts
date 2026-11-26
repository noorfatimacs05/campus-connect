import "server-only";
import { after } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { emailEnabled, sendNotificationEmail } from "@/lib/email";

/**
 * In-app notifications are created by database triggers. This adds the email copy
 * via Resend — after the response is sent, so the UI never waits on email delivery.
 */
export function emailUsers(recipients: string[] | "all", subject: string, heading: string, body: string, path: string, ctaLabel?: string) {
  const admin = createAdminClient();
  if (!admin || !emailEnabled()) return;

  after(async () => {
    try {
      let emails: string[] = [];
      if (recipients === "all") {
        const { data } = await admin.auth.admin.listUsers({ perPage: 1000 });
        emails = (data?.users ?? []).filter((u) => u.email_confirmed_at && u.email).map((u) => u.email!);
      } else {
        const users = await Promise.all(recipients.map((id) => admin.auth.admin.getUserById(id)));
        emails = users.map((u) => u.data.user?.email).filter((e): e is string => Boolean(e));
      }
      await sendNotificationEmail(emails, subject, heading, body, path, ctaLabel);
    } catch (err) {
      console.error("[notify] email failed", err);
    }
  });
}
