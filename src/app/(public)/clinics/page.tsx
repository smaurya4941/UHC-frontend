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

      <section aria-labelledby="clinic-faq-title" className="bg-surface py-14 md:py-16">
        <div className={container}>
          <div className="mb-8">
            <h2 id="clinic-faq-title" className="text-[1.75rem] leading-tight font-bold whitespace-nowrap text-brand-navy md:text-[2.125rem]">Questions about renting</h2>
            <p className="mt-2 text-slate-600">Quick answers before you plan a visit.</p>
          </div>
          <div className="grid items-start gap-4 md:grid-cols-2">
            {RENT_FAQS.map(({ q, a }) => (
              <details key={q} className="group rounded-xl border border-slate-200 bg-white px-5 shadow-sm open:ring-1 open:ring-brand-blue/30">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 py-3 font-semibold text-brand-navy hover:text-brand-blue [&::-webkit-details-marker]:hidden">
                  {q} <Icon name="chevronDown" className="h-5 w-5 shrink-0 transition group-open:rotate-180" />
                </summary>
                <p className="pb-5 leading-relaxed text-slate-600">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
