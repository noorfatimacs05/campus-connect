"use client";

import { Dialog as D } from "radix-ui";
import { X } from "@/components/ui/icons";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const Dialog = D.Root;
export const DialogTrigger = D.Trigger;
export const DialogClose = D.Close;

/** Centered modal on desktop, bottom sheet on mobile. */
export function DialogContent({ title, description, children, className, wide }: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  wide?: boolean;
}) {
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-50 bg-[rgb(18_19_42/0.28)] backdrop-blur-[6px] data-[state=open]:animate-[fade-up_.2s_ease]" />
      <D.Content
        className={cn(
          "glass-strong fixed z-50 flex max-h-[92dvh] w-full flex-col overflow-hidden focus:outline-none",
          "inset-x-0 bottom-0 rounded-t-[28px] data-[state=open]:animate-[fade-up_.28s_cubic-bezier(.2,.8,.2,1)]",
          "sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[28px] sm:data-[state=open]:animate-pop",
          wide ? "sm:max-w-2xl" : "sm:max-w-lg",
          className,
        )}
      >
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-line-strong sm:hidden" />
        <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-1">
          <div>
            <D.Title className="font-display text-xl font-bold tracking-tight">{title}</D.Title>
            {description ? (
              <D.Description className="mt-1 text-sm text-muted">{description}</D.Description>
            ) : (
              <D.Description className="sr-only">{title}</D.Description>
            )}
          </div>
          <D.Close className="-mr-2 grid size-9 shrink-0 place-items-center rounded-full text-muted hover:bg-surface-3 hover:text-ink" aria-label="Close">
            <X className="size-4" />
          </D.Close>
        </div>
        <div className="overflow-y-auto px-6 pt-3 pb-6">{children}</div>
      </D.Content>
    </D.Portal>
  );
}
