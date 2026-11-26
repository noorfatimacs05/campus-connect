"use client";

import { TriangleAlert } from "@/components/ui/icons";
import { Button, LinkButton } from "@/components/ui/button";

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="card mx-auto mt-10 flex max-w-md flex-col items-center p-8 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-danger-soft text-danger"><TriangleAlert className="size-6" /></span>
      <h1 className="mt-4 font-display text-xl font-bold">Something went wrong</h1>
      <p className="mt-1.5 text-sm text-muted">{error.message || "An unexpected error occurred while loading this page."}</p>
      <div className="mt-6 flex gap-2">
        <LinkButton href="/home" variant="secondary">Go home</LinkButton>
        <Button onClick={reset}>Try again</Button>
      </div>
    </div>
  );
}
