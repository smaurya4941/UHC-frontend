import Image from "next/image";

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

export function DoctorAvatar({ name, photo, size = "md", className = "" }: {
  name: string;
  photo: string | null;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const initials = name.replace(/^Dr\.?\s+/i, "").split(/\s+/).slice(0, 2).map((word) => word[0]).join("");
  if (!photo) return <Avatar initials={initials} size={size} className={className} />;
  return (
    <Image
      src={photo}
      alt=""
      width={96}
      height={96}
      unoptimized
      className={`shrink-0 rounded-full object-cover ${sizes[size]} ${className}`}
    />
  );
}
