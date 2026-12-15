import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { Container } from "./Section";

export function FaqAccordion({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="grid gap-3">
      {items.map(({ q, a }) => (
        <details key={q} className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm open:border-brand-blue/35 open:bg-surface">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold text-brand-navy hover:bg-surface focus-visible:outline-offset-[-4px] sm:px-6 [&::-webkit-details-marker]:hidden">
            {q}
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface text-brand-blue ring-1 ring-slate-200 group-open:bg-brand-blue group-open:text-white group-open:ring-brand-blue">
              <Icon name="plus" className="h-4 w-4 motion-safe:transition-transform group-open:rotate-45" />
            </span>
          </summary>
          <p className="mx-5 max-w-3xl border-t border-brand-blue/15 pt-4 pb-5 text-slate-700 sm:mx-6">{a}</p>
        </details>
      ))}
    </div>
  );
}

/** Homepage FAQ preview with a heading above the full-width accordion. */
export function FaqSection({ items, action }: { items: { q: string; a: string }[]; action?: ReactNode }) {
  return (
    <section id="home-faqs" aria-labelledby="home-faqs-title" className="w-full scroll-mt-24 bg-white py-12 md:py-16">
      <Container>
        <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 sm:mb-9">
          <h2 id="home-faqs-title" className="text-[clamp(1.375rem,6vw,2.5rem)] leading-tight font-bold whitespace-nowrap text-brand-navy">
            Frequently asked questions
          </h2>
          {action}
        </div>
        <FaqAccordion items={items} />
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
