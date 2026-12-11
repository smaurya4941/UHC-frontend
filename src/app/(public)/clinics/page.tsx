import type { Metadata } from "next";
import { Icon } from "@/components/ui/Icon";
import { ClinicList } from "@/features/demo/ClinicList";
import { RENT_FAQS } from "@/lib/demo/catalog";
import { BUILDING_FACILITIES } from "@/lib/demo/data";

export const metadata: Metadata = {
  title: "Find a clinic to rent",
  description: "Search furnished clinic rooms at UHC Tower, Noida by speciality, facility or floor. Compare monthly rents and enquire about a visit.",
};

const container = "mx-auto w-full max-w-7xl px-5 md:px-8";

export default function ClinicsPage() {
  return (
    <>
      <ClinicList>
        <section id="facilities" aria-labelledby="facilities-title" className={`${container} scroll-mt-24 pb-9 md:pb-11`}>
          <div className="border-t border-slate-200 pt-7">
            <h2 id="facilities-title" className="text-2xl leading-tight font-bold text-brand-navy">Building facilities</h2>
            <ul className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              {BUILDING_FACILITIES.map((facility) => (
                <li key={facility.title} className="flex gap-3">
                  <Icon name={facility.icon} className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue" />
                  <div>
                    <h3 className="text-sm font-bold text-brand-navy">{facility.title}</h3>
                    <p className="mt-0.5 text-sm text-slate-600">{facility.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </ClinicList>

      <section aria-labelledby="clinic-faq-title" className={`${container} grid gap-4 py-9 md:grid-cols-[1fr_2fr] md:gap-10 md:py-11`}>
        <h2 id="clinic-faq-title" className="text-2xl leading-tight font-bold text-brand-navy">Clinic rental FAQs</h2>
        <div className="border-t border-slate-200">
          {RENT_FAQS.map(({ q, a }) => (
            <details key={q} className="group border-b border-slate-200">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-3 text-sm font-semibold text-brand-navy hover:text-brand-blue [&::-webkit-details-marker]:hidden">
                {q} <Icon name="chevronDown" className="h-4 w-4 shrink-0 group-open:rotate-180" />
              </summary>
              <p className="pb-4 text-sm text-slate-600">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
