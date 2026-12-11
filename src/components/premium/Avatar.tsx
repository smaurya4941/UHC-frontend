import { TONES, type Tone } from "@/lib/demo/data";

const SIZES = {
  sm: "h-9 w-9 text-xs",
  md: "h-12 w-12 text-sm",
  lg: "h-16 w-16 text-lg",
  xl: "h-24 w-24 text-2xl",
  "2xl": "h-32 w-32 text-4xl",
} as const;

/**
 * Gradient avatar with initials. Used instead of photos in the demo (no real people's photos).
 * When the backend is wired, pass an approved photo URL in place of this component.
 */
export function Avatar({ initials, tone = "blue", size = "md", className = "" }: { initials: string; tone?: Tone; size?: keyof typeof SIZES; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br font-display font-bold text-white shadow-soft ${TONES[tone].grad} ${SIZES[size]} ${className}`}
    >
      <span className="absolute -top-1/3 -right-1/4 h-full w-full rounded-full bg-white/20" />
      <span className="relative">{initials}</span>
    </span>
  );
}
