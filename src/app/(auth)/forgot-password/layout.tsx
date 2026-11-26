import type { ReactNode } from "react";

// The page itself is a client component, so its title is set here.
export const metadata = { title: "Forgot password" };

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
