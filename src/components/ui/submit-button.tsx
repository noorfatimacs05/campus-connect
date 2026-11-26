"use client";

import { useFormStatus } from "react-dom";
import type { ComponentProps } from "react";
import { buttonClass, type ButtonSize, type ButtonVariant } from "./button";
import { Spinner } from "./spinner";

/** Submit button that shows a spinner and disables itself while its form is pending. */
export function SubmitButton({ children, variant = "primary", size = "md", className, pendingText, ...props }: ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  pendingText?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending || props.disabled} aria-busy={pending} className={buttonClass(variant, size, className)} {...props}>
      {pending ? (
        <>
          <Spinner /> {pendingText ?? children}
        </>
      ) : (
        children
      )}
    </button>
  );
}
