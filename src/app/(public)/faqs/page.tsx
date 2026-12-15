import type { Metadata } from "next";
import { FaqAccordion } from "@/components/premium/Blocks";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { faqGroups } from "@/features/home/faqs";

export const metadata: Metadata = {
  title: "FAQs",
  description: "Answers about UHC appointments, video consultations, visiting Gurugram and renting a clinic.",
};

export default function FaqPage() {
  return (
    <>
      <section aria-labelledby="faq-title" className="border-b border-slate-200 bg-surface">
        <div className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
          <h1 id="faq-title" className="text-4xl font-bold text-brand-navy md:text-5xl">Frequently asked questions</h1>
          <p className="mt-4 max-w-xl text-lg text-slate-700">Find answers about booking, visiting UHC, or renting a clinic.</p>
        </div>
      </section>
      <div className="mx-auto grid max-w-7xl items-start gap-8 px-5 py-10 md:px-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12 lg:py-14">
        <aside className="lg:sticky lg:top-24">
          <nav aria-label="FAQ topics" className="rounded-2xl border border-slate-200 bg-white p-3">
            <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
              {faqGroups.map(({ id, title }) => (
                <li key={id}>
                  <a href={`#${id}`} className="flex min-h-11 items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-brand-blue hover:bg-surface">
                    {title}<Icon name="chevronRight" className="h-4 w-4 shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        <div className="min-w-0 space-y-10">
          {faqGroups.map(({ id, title, items }) => (
            <section key={id} id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
              <h2 id={`${id}-title`} className="mb-4 text-2xl font-bold text-brand-navy">{title}</h2>
              <FaqAccordion items={items} />
            </section>
          ))}
          <section aria-labelledby="faq-contact" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-surface p-6">
            <h2 id="faq-contact" className="text-xl font-bold text-brand-navy">Still have a question?</h2>
            <ButtonLink href="/contact">Contact UHC</ButtonLink>
          </section>
        </div>
      </div>
    </>
  );
}
