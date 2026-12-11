import type { ReactNode } from "react";

/** Constrained, single-column layout for patient sign-in and account recovery. */
export function AuthCard({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="border-b border-slate-200 bg-surface px-5 py-8 md:py-12">
      <section className="mx-auto w-full max-w-lg rounded-lg border border-slate-200 bg-white p-5 sm:p-8">
        <h1 className="text-2xl font-bold text-brand-navy sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-slate-600">{subtitle}</p>}
        <div className="mt-6">{children}</div>
        {footer && <div className="mt-6 border-t border-slate-200 pt-4 text-sm text-slate-600">{footer}</div>}
      </section>
    </div>
  );
}
