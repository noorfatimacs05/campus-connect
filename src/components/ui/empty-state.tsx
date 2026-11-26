import type { LucideIcon } from "@/components/ui/icons";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Orbs } from "./orbs";

export function EmptyState({ icon: Icon, title, description, action, className }: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("card flex flex-col items-center px-6 py-14 text-center", className)}>
      <div className="relative isolate mb-6">
        <Orbs preset="small" />
        <span className="glass-strong grid size-16 place-items-center rounded-[22px] text-ink">
          <Icon className="size-7" weight="duotone" />
        </span>
      </div>
      <h3 className="font-display text-xl font-bold">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
