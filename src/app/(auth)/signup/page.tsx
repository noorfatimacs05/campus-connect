import Link from "next/link";
import { SignupForm } from "./signup-form";

export const metadata = { title: "Create account" };

export default function SignupPage() {
  return (
    <>
      <h1 className="mb-5 font-display text-[30px] leading-tight font-bold tracking-tight">Join your department</h1>
      <SignupForm />
      <p className="mt-5 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-ink hover:underline">Sign in</Link>
      </p>
    </>
  );
}
