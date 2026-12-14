import type { Metadata } from "next";
import Image from "next/image";
import { Icon } from "@/components/ui/Icon";
import { PublicDirectory } from "@/features/rentals/PublicDirectory";
import { RENT_FAQS } from "@/lib/demo/catalog";
import { BUILDING_FACILITIES } from "@/lib/demo/data";

export const metadata: Metadata = {
  title: "Find a clinic to rent",
  description: "Search furnished clinic rooms at UHC Tower, Noida by speciality, facility or floor. Compare monthly rents and enquire about a visit.",
};

const container = "mx-auto w-full max-w-7xl px-5 md:px-8";

/*
 * Stock photos (Pexels licence). Replace with photos of the real building when available.
 * clinic-lobby 8459996, waiting-lounge 34002026, parking 6915501; rooms are listed in lib/demo/data.ts.
 */
const facilityPhotos: Record<string, { image: string; alt: string }> = {
  "Shared reception": { image: "/home/clinic-lobby.webp", alt: "A clinic reception desk with a seating area" },
  "Waiting lounges": { image: "/clinics/waiting-lounge.webp", alt: "A waiting lounge with chairs and a glass table" },
  "Visitor parking": { image: "/clinics/parking.webp", alt: "A basement car park with a lift lobby sign" },
};
const photoFacilities = BUILDING_FACILITIES.filter((facility) => facilityPhotos[facility.title]).map((facility) => ({ ...facility, ...facilityPhotos[facility.title] }));
const otherFacilities = BUILDING_FACILITIES.filter((facility) => !facilityPhotos[facility.title]);

export default function ClinicsPage() {
  return (
    <>
      <PublicDirectory>
        <section id="facilities" aria-labelledby="facilities-title" className="scroll-mt-24 border-t border-slate-200 bg-surface py-14 md:py-16">
          <div className={container}>
            <h2 id="facilities-title" className="text-[1.75rem] leading-tight font-bold text-brand-navy md:text-[2.125rem]">Shared by every clinic in the building</h2>
            <p className="mt-2 max-w-2xl text-slate-600">You run your practice. The building takes care of the front desk, the waiting areas and the basics.</p>
            <ul className="mt-8 grid gap-5 md:grid-cols-3">
              {photoFacilities.map((facility) => (
                <li key={facility.title} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="relative aspect-[4/3]">
                    <Image src={facility.image} alt={facility.alt} fill sizes="(max-width: 767px) 100vw, 400px" className="object-cover" />
                  </div>
                  <div className="p-5">
                    <h3 className="font-bold text-brand-navy">{facility.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{facility.text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <ul className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-3">
              {otherFacilities.map((facility) => (
                <li key={facility.title} className="flex gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white text-brand-blue ring-1 ring-slate-200">
                    <Icon name={facility.icon} className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-brand-navy">{facility.title}</h3>
                    <p className="mt-0.5 text-sm text-slate-600">{facility.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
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
