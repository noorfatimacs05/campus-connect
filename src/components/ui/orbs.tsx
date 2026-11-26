import { cn } from "@/lib/utils";

type OrbTone = "violet" | "blue" | "pink" | "lime" | "peach" | "mint";

/** Maps a club pastel to the orb gradient that matches it. */
export const CLUB_ORB: Record<string, OrbTone> = {
  lavender: "violet",
  sky: "blue",
  pink: "pink",
  yellow: "lime",
  peach: "peach",
  mint: "mint",
};

const PRESETS = {
  // [tone, size px, position classes]
  brand: [["violet", 180, "-top-10 -left-8"], ["blue", 140, "-right-6 top-1/3"], ["pink", 110, "-bottom-8 left-1/3"]],
  corner: [["violet", 150, "-top-12 -right-10"], ["pink", 90, "top-10 -right-14"]],
  pair: [["blue", 120, "-top-8 -left-6"], ["pink", 100, "-right-6 -bottom-6"]],
  small: [["violet", 56, "-top-3 -left-3"], ["pink", 40, "-right-2 -bottom-2"]],
} satisfies Record<string, [OrbTone, number, string][]>;

/**
 * Crisp gradient orbs rendered behind a glass card (put both inside a `relative isolate` wrapper).
 * The card's backdrop blur frosts them, which is what makes glass read as glass.
 */
export function Orbs({ preset = "corner", tone, className }: { preset?: keyof typeof PRESETS; tone?: OrbTone; className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 -z-10", className)}>
      {PRESETS[preset].map(([t, size, pos], i) => (
        <span key={i} className={cn("orb", `orb-${i === 0 && tone ? tone : t}`, pos)} style={{ width: size, height: size }} />
      ))}
    </div>
  );
}
