import type { ReactNode } from "react";

/** Simple content page wrapper for About, Contact, Privacy, Terms and upcoming modules. */
export function InfoPage({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  return (
    <>
      <header className="border-b border-slate-200 bg-surface px-5 py-8 md:py-11">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-3xl font-bold text-brand-navy">{title}</h1>
          {intro && <p className="mt-2 text-slate-600">{intro}</p>}
        </div>
      </header>
      {children && <div className="mx-auto max-w-3xl space-y-4 px-5 py-8 text-slate-700">{children}</div>}
    </>
  );
}
