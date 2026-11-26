"use client";

import { Check } from "@/components/ui/icons";
import { CLUB_COLORS, CLUB_ICONS } from "@/lib/constants";
import { ICONS } from "@/components/ui/club-icon";
import { cn } from "@/lib/utils";

/** Icon + color swatches used when requesting or editing a club. */
export function AppearancePicker({ icon, color, onIcon, onColor }: { icon: string; color: string; onIcon: (v: string) => void; onColor: (v: string) => void }) {
  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-[13px] font-semibold text-ink-2">Color</p>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Club color">
          {CLUB_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={color === c}
              aria-label={c}
              onClick={() => onColor(c)}
              className={cn("grid size-9 place-items-center rounded-full ring-offset-2 ring-offset-surface transition-all", color === c && "ring-2 ring-ink")}
              style={{ background: `var(--c-${c})`, color: `var(--c-${c}-fg)` }}
            >
              {color === c && <Check className="size-4" strokeWidth={3} />}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-[13px] font-semibold text-ink-2">Icon</p>
        <div className="grid grid-cols-8 gap-1.5" role="radiogroup" aria-label="Club icon">
          {CLUB_ICONS.map((i) => {
            const Icon = ICONS[i];
            return (
              <button
                key={i}
                type="button"
                role="radio"
                aria-checked={icon === i}
                aria-label={i}
                onClick={() => onIcon(i)}
                className={cn("grid aspect-square place-items-center rounded-xl border border-line text-muted transition-all hover:text-ink", icon === i && "border-transparent")}
                style={icon === i ? { background: `var(--c-${color})`, color: `var(--c-${color}-fg)` } : undefined}
              >
                <Icon className="size-[18px]" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
