import type { Metadata } from "next";
import { Icon } from "@/components/ui/Icon";
import { ClinicFeatures } from "@/features/rentals/ClinicFeatures";
import { PublicDirectory } from "@/features/rentals/PublicDirectory";
import { RENT_FAQS } from "@/lib/public-catalog";
import { getSiteInfo } from "@/lib/site";

export const metadata: Metadata = {
  title: "Work with us",
  description: "Rent a ready-to-use clinic in Gurugram with appointment coordination and administrative support from Unified Health Clinics.",
};

const container = "mx-auto w-full max-w-7xl px-5 md:px-8";

export default async function ClinicsPage() {
  const { address } = await getSiteInfo();
  return (
    <>
      <PublicDirectory address={address}>
        <ClinicFeatures />
      </PublicDirectory>

      <section aria-labelledby="clinic-faq-title" className={`${container} grid gap-6 py-14 md:grid-cols-[1fr_2fr] md:gap-12 md:py-16`}>
        <h2 id="clinic-faq-title" className="text-[1.75rem] leading-tight font-bold text-brand-navy md:text-[2.125rem]">Questions about renting</h2>
        <div className="border-t border-slate-200">
          {RENT_FAQS.map(({ q, a }) => (
            <details key={q} className="group border-b border-slate-200">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 py-3 font-semibold text-brand-navy hover:text-brand-blue [&::-webkit-details-marker]:hidden">
                {q} <Icon name="chevronDown" className="h-4 w-4 shrink-0 group-open:rotate-180" />
              </summary>
              <p className="pb-5 leading-relaxed text-slate-600">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
