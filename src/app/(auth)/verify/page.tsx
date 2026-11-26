import Link from "next/link";
import { redirect } from "next/navigation";
import { MailCheck } from "@/components/ui/icons";
import { VerifyForm } from "./verify-form";

export const metadata = { title: "Verify your email" };

export default async function VerifyPage({ searchParams }: PageProps<"/verify">) {
  const { email, resent } = await searchParams;
  if (typeof email !== "string" || !email) redirect("/signup");

  return (
    <>
      <span className="mb-6 grid size-14 place-items-center rounded-2xl bg-accent-soft text-accent-ink">
        <MailCheck className="size-7" />
      </span>
      <h1 className="font-display text-[34px] leading-tight font-bold tracking-tight">Check your inbox</h1>
      <p className="mt-2 mb-8 text-muted">
        {resent ? "Your email isn't verified yet, so we sent a fresh code to " : "We sent a 6-digit code to "}
        <span className="font-semibold text-ink">{email}</span>. Enter it below, or tap the link in the email.
      </p>
      <VerifyForm email={email} />
      <p className="mt-8 text-center text-sm text-muted">
        Wrong email? <Link href="/signup" className="font-semibold text-ink hover:underline">Start over</Link>
      </p>
    </>
  );
}
