"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

/** One-shot toasts driven by query flags (?welcome=1 after verifying, ?reset=1 after a password change). */
export function WelcomeToast({ welcome, reset, denied, name }: { welcome: boolean; reset: boolean; denied: boolean; name: string }) {
  const router = useRouter();
  useEffect(() => {
    if (!welcome && !reset && !denied) return;
    if (welcome) toast.success(`You're verified, ${name}! 🎉`, { description: "Start by joining a few clubs." });
    if (reset) toast.success("Password updated");
    if (denied) toast.error("That page is for admins only.");
    router.replace("/home", { scroll: false });
  }, [welcome, reset, denied, name, router]);
  return null;
}
