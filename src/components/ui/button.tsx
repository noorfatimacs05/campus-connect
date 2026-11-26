import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const variants = {
  primary: "bg-ink text-bg shadow-[inset_0_1px_0_rgb(255_255_255/0.14)] hover:opacity-90",
  accent: "bg-[image:var(--grad-brand)] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3)] hover:brightness-110",
  secondary: "glass-btn text-ink hover:bg-glass-strong",
  soft: "bg-accent-soft text-accent-ink hover:bg-[rgb(91_75_255/0.16)]",
  ghost: "text-ink-2 hover:bg-surface-3 hover:text-ink",
  pop: "bg-pop text-pop-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.6)] hover:brightness-105",
  danger: "bg-danger text-white hover:brightness-110",
  "danger-soft": "bg-danger-soft text-danger hover:brightness-95 dark:hover:brightness-125",
} as const;

const sizes = {
  sm: "h-8 px-3.5 text-[13px] gap-1.5 rounded-full",
  md: "h-10 px-[18px] text-sm gap-2 rounded-full",
  lg: "h-12 px-6 text-[15px] gap-2 rounded-full",
  icon: "h-10 w-10 rounded-full",
  "icon-sm": "h-8 w-8 rounded-full",
} as const;

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) {
  return cn(
    "inline-flex shrink-0 items-center justify-center font-semibold whitespace-nowrap select-none transition-all duration-200 active:scale-[0.96] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
    variants[variant],
    sizes[size],
    className,
  );
}

type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant; size?: ButtonSize };

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, size, className)} {...props} />;
}

type LinkButtonProps = ComponentProps<typeof Link> & { variant?: ButtonVariant; size?: ButtonSize };

export function LinkButton({ variant, size, className, ...props }: LinkButtonProps) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}
