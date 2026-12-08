import type { ReactNode } from "react";

/** Simple content page wrapper for About, Contact, Privacy, Terms and upcoming modules. */
export function InfoPage({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold text-brand-navy">{title}</h1>
      {intro && <p className="mt-3 text-lg text-slate-600">{intro}</p>}
      {children && <div className="mt-6 space-y-4 text-slate-700">{children}</div>}
    </div>
  );
}
