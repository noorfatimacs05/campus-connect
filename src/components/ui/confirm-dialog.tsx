"use client";

import { AlertDialog as A } from "radix-ui";
import { useState, useTransition, type ReactNode } from "react";
import { buttonClass } from "./button";
import { Spinner } from "./spinner";

/**
 * Wraps a trigger with an "are you sure?" step for destructive actions.
 * The dialog stays open with a spinner until the action resolves.
 */
export function ConfirmDialog({ trigger, title, description, confirmLabel = "Confirm", destructive = true, onConfirm, open: openProp, onOpenChange }: {
  trigger?: ReactNode;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => Promise<unknown> | unknown;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [innerOpen, setInnerOpen] = useState(false);
  const open = openProp ?? innerOpen;
  const setOpen = onOpenChange ?? setInnerOpen;
  const [pending, start] = useTransition();

  return (
    <A.Root open={open} onOpenChange={setOpen}>
      {trigger && <A.Trigger asChild>{trigger}</A.Trigger>}
      <A.Portal>
        <A.Overlay className="fixed inset-0 z-50 bg-[rgb(18_19_42/0.28)] backdrop-blur-[6px]" />
        <A.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-32px)] max-w-sm -translate-x-1/2 -translate-y-1/2 glass-strong rounded-[28px] p-6 data-[state=open]:animate-pop">
          <A.Title className="font-display text-lg font-bold">{title}</A.Title>
          <A.Description className="mt-1.5 text-sm text-muted">{description}</A.Description>
          <div className="mt-6 flex justify-end gap-2">
            <A.Cancel className={buttonClass("secondary")} disabled={pending}>Cancel</A.Cancel>
            <button
              type="button"
              disabled={pending}
              className={buttonClass(destructive ? "danger" : "primary")}
              onClick={() =>
                start(async () => {
                  await onConfirm();
                  setOpen(false);
                })
              }
            >
              {pending && <Spinner />} {confirmLabel}
            </button>
          </div>
        </A.Content>
      </A.Portal>
    </A.Root>
  );
}
