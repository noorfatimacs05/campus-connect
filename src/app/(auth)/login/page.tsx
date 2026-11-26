import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : "/home";
  return (
    <>
      <h1 className="mb-5 font-display text-[30px] leading-tight font-bold tracking-tight">Welcome back</h1>
      <LoginForm next={next} linkError={sp.error === "link"} />
      <p className="mt-5 text-center text-sm text-muted">
        New to Campus Connect?{" "}
        <Link href="/signup" className="font-semibold text-ink hover:underline">Create an account</Link>
      </p>
    </>
  );
}
