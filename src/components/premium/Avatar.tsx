const sizes = {
  sm: "h-9 w-9 text-xs",
  md: "h-12 w-12 text-sm",
  lg: "h-16 w-16 text-lg",
  xl: "h-24 w-24 text-2xl",
} as const;

/** Initials used for demo records without profile photos. */
export function Avatar({ initials, size = "md", className = "" }: { initials: string; size?: keyof typeof sizes; className?: string }) {
  return (
    <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[#e8f1fa] font-semibold text-brand-blue ${sizes[size]} ${className}`}>
      {initials}
    </span>
  );
}
