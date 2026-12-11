import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { Container, Eyebrow } from "./Section";

/** Two-column FAQ: heading on the left, accordion on the right. */
export function FaqSection({ title = "Questions, answered", items, aside }: { title?: string; items: { q: string; a: string }[]; aside?: ReactNode }) {
  return (
    <section className="pb-20 md:pb-24">
      <Container className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div>
          <Eyebrow>FAQs</Eyebrow>
          <h2 className="mt-4 text-3xl font-extrabold text-ink md:text-4xl">{title}</h2>
          {aside}
        </div>
        <div className="space-y-3">
          {items.map((f) => (
            <details key={f.q} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-soft open:ring-2 open:ring-brand-blue/20">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink">
                {f.q}
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 transition group-open:rotate-45 group-open:bg-brand-blue group-open:text-white">
                  <Icon name="plus" className="h-4 w-4" />
                </span>
              </summary>
              <p className="mt-3 text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}

/** Closing gradient call-to-action band. */
export function CtaBand({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className="pb-24">
      <Container>
        <div className="relative overflow-hidden rounded-[2.5rem] bg-brand-gradient p-8 text-white shadow-lift md:p-12">
          <div className="absolute -top-16 -right-16 h-64 w-64 rounded-full bg-white/10" />
          <div className="absolute right-40 -bottom-24 h-56 w-56 rounded-full bg-white/10" />
          <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <h2 className="text-3xl font-extrabold md:text-4xl">{title}</h2>
              <p className="mt-3 text-blue-50">{text}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">{children}</div>
          </div>
        </div>
      </Container>
    </section>
  );
}

/** Outline button for use on the gradient band. */
export function BandLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 font-semibold text-white ring-1 ring-white/40 transition hover:bg-white/10">
      {children}
    </a>
  );
}
