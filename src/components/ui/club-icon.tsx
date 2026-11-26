import {
  BookOpen, Bot, Camera, CodeXml, Cpu, FlaskConical, Gamepad2, Globe, Heart, Mic, Music, Palette, Rocket, Shield, Sparkles, Trophy,
  type LucideIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/utils";

export const ICONS: Record<string, LucideIcon> = {
  code: CodeXml, robot: Bot, game: Gamepad2, shield: Shield, heart: Heart, book: BookOpen, star: Sparkles,
  rocket: Rocket, cpu: Cpu, palette: Palette, camera: Camera, music: Music, trophy: Trophy, globe: Globe, mic: Mic, flask: FlaskConical,
};

export function ClubIcon({ icon, color, size = 40, className }: { icon: string; color: string; size?: number; className?: string }) {
  const Icon = ICONS[icon] ?? Sparkles;
  return (
    <span
      aria-hidden
      className={cn("inline-grid shrink-0 place-items-center", className)}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.32,
        background: `var(--c-${color}, var(--c-lavender))`,
        color: `var(--c-${color}-fg, var(--c-lavender-fg))`,
      }}
    >
      <Icon weight="duotone" style={{ width: size * 0.52, height: size * 0.52 }} />
    </span>
  );
}
