import { cn, hueFromId, initials } from "@/lib/utils";

/** Profile photo when the user has one, otherwise colorful initials derived from their id. */
export function Avatar({ id, name, src, size = 36, className }: { id: string; name: string; src?: string | null; size?: number; className?: string }) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- remote profile photos of any origin
      <img
        src={src}
        alt=""
        aria-hidden
        width={size}
        height={size}
        loading="lazy"
        className={cn("inline-block shrink-0 rounded-full bg-surface-3 object-cover select-none", className)}
        style={{ width: size, height: size }}
      />
    );
  }
  const hue = hueFromId(id);
  return (
    <span
      aria-hidden
      className={cn("inline-grid shrink-0 place-items-center rounded-full font-semibold select-none", className)}
      style={{
        width: size,
        height: size,
        fontSize: Math.max(10, size * 0.38),
        background: `linear-gradient(135deg, hsl(${hue} 85% 82%), hsl(${(hue + 40) % 360} 80% 72%))`,
        color: `hsl(${hue} 55% 22%)`,
      }}
    >
      {initials(name) || "?"}
    </span>
  );
}
