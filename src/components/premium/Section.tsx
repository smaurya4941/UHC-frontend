import type { ReactNode } from "react";

export function Eyebrow({ children, className = "", dark = false }: { children: ReactNode; className?: string; dark?: boolean }) {
  const look = dark ? "bg-white/10 text-white ring-white/25" : "bg-white/80 text-brand-blue shadow-soft ring-slate-200/70";
  return (
    <p className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold tracking-wider uppercase ring-1 ${look} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dark ? "bg-accent-amber" : "bg-brand-teal"}`} />
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  action,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: "left" | "center";
  action?: ReactNode;
}) {
  const center = align === "center";
  return (
    <div className={`mb-10 flex flex-col gap-4 ${center ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"}`}>
      <div className={center ? "max-w-2xl" : "max-w-2xl"}>
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 className="mt-4 text-3xl font-extrabold text-ink md:text-4xl">{title}</h2>
        {subtitle && <p className="mt-3 text-lg text-slate-600">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-7xl px-5 md:px-8 ${className}`}>{children}</div>;
}
