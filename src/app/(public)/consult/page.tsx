import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { FeaturedDoctors, PublicSpecialties, specialtyIcon } from "@/features/doctors/PublicCatalog";
import { Icon, type IconName } from "@/components/ui/Icon";
import { CONCERNS } from "@/lib/demo/catalog";

export const metadata: Metadata = {
  title: "Consult a doctor",
  description: "Find a UHC doctor by speciality or health concern. Compare fees for online consultations and in-clinic visits in Noida.",
};

const container = "mx-auto w-full max-w-7xl px-5 md:px-8";
const heading = "text-2xl font-bold leading-tight text-brand-navy md:text-[1.75rem]";
const primaryLink = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-brand-blue px-5 py-3 text-sm font-semibold text-white hover:bg-brand-blue-dark";
const secondaryLink = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-brand-blue hover:border-brand-blue hover:bg-slate-50";
const textLink = "inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue";

const visitDetails = [
  { icon: "shield", label: "Verified doctors" },
  { icon: "calendar", label: "Live availability" },
  { icon: "rupee", label: "Fees shown upfront" },
] satisfies { icon: IconName; label: string }[];

const faqs = [
  { q: "How do I know a doctor is verified?", a: "UHC checks each doctor’s registration and qualifications before publishing their profile." },
  { q: "Where can I see consultation fees and available times?", a: "Open a doctor’s profile to compare fees and check availability by date and consultation mode. Online booking is coming soon." },
];

export default function ConsultPage() {
  return (
    <div className="bg-white text-slate-800">
      <section aria-labelledby="consult-title" className="border-b border-slate-200 bg-surface">
        <div className={`${container} grid gap-6 py-8 sm:py-10 md:grid-cols-[1fr_0.95fr] md:items-center md:gap-10 lg:gap-16`}>
          <div>
            <h1 id="consult-title" className="max-w-lg text-[2.25rem] leading-[1.1] font-bold text-brand-navy sm:text-[2.625rem] lg:text-5xl">
              Consult a doctor online
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-slate-700">
              Find doctors offering video consultations or in-person visits at Unified Health Clinics, UHC Tower, Noida.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/doctors?mode=online" className={primaryLink}>
                <Icon name="video" className="h-4 w-4" /> Consult online
              </Link>
              <Link href="/doctors?mode=in_clinic" className={secondaryLink}>
                Find an in-clinic doctor
              </Link>
            </div>

          </div>
          <div className="relative hidden aspect-[16/9] overflow-hidden rounded-lg bg-slate-200 md:block">
            {/* Photo by Daniel Sone for the National Cancer Institute, via Unsplash (NFvdKIhxYlU). */}
            <Image
              src="/consult/stethoscope-laptop.webp"
              alt=""
              fill
              sizes="(max-width: 767px) 1px, (max-width: 1279px) 45vw, 565px"
              className="object-cover object-center"
            />
          </div>
        </div>
      </section>

      <div className="border-b border-slate-200">
        <ul className={`${container} grid grid-cols-3 py-3 sm:py-4`}>
          {visitDetails.map((detail) => (
            <li key={detail.label} className="flex items-center justify-center gap-1.5 border-slate-200 px-1.5 text-center text-xs leading-snug font-medium text-slate-700 not-first:border-l sm:gap-2.5 sm:text-sm">
              <Icon name={detail.icon} className="h-4 w-4 shrink-0 text-brand-blue sm:h-5 sm:w-5" />
              {detail.label}
            </li>
          ))}
        </ul>
      </div>

      <Suspense>
        <PublicSpecialties>{(specialties) => {
          const concerns = CONCERNS.filter((concern) => specialties.some((specialty) => specialty.slug === concern.spec));
          return (
            <>
              <section aria-labelledby="specialities-title" className={`${container} pt-9 pb-10 md:pt-11 md:pb-12`}>
                <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
                  <div>
                    <h2 id="specialities-title" className={heading}>Browse by speciality</h2>
                    <p className="mt-1 text-sm text-slate-600">Choose a speciality to see doctors, fees and available times.</p>
                  </div>
                  <Link href="/doctors" className={secondaryLink}>View all doctors <Icon name="arrowRight" className="h-4 w-4" /></Link>
                </div>

                {specialties.length === 0 && <p className="text-sm text-slate-600">Specialties will appear here when available.</p>}
                <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3 xl:grid-cols-8">
                  {specialties.map((speciality) => (
                      <li key={speciality.slug} className="min-w-0">
                        <Link href={`/doctors?specialization=${encodeURIComponent(speciality.slug)}`} className="group flex h-full flex-col items-center rounded-lg border border-slate-200 px-2 py-4 text-center hover:border-brand-blue hover:bg-surface">
                          <span className="mb-3 grid h-11 w-11 place-items-center rounded-full bg-[#eaf2f9] text-brand-blue">
                            <Icon name={specialtyIcon(speciality.slug)} className="h-6 w-6" />
                          </span>
                          <h3 className="text-sm leading-snug font-bold text-brand-navy">{speciality.name}</h3>
                          <span className="pt-2 text-xs font-semibold text-brand-blue group-hover:underline">
                            View doctors
                          </span>
                        </Link>
                      </li>
                  ))}
                </ul>
              </section>

              {concerns.length > 0 && <section aria-labelledby="concerns-title" className="border-y border-slate-200 bg-surface py-9 md:py-11">
                <div className={container}>
                  <h2 id="concerns-title" className={heading}>Common health concerns</h2>
                  <p className="mt-1 text-sm text-slate-600">Find a doctor based on what you need help with.</p>
                  <ul className="mt-5 grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
                    {concerns.map((concern) => (
                      <li key={concern.title}>
                        <Link
                          href={`/doctors?specialization=${concern.spec}`}
                          className="group flex h-full min-h-14 items-center gap-3 rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm leading-snug font-medium text-brand-navy hover:border-brand-blue"
                        >
                          <Icon name={specialtyIcon(concern.spec)} className="h-5 w-5 shrink-0 text-brand-blue" />
                          <span className="flex-1">{concern.title}</span>
                          <Icon name="chevronRight" className="h-4 w-4 shrink-0 text-slate-500 group-hover:text-brand-blue" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>}
            </>
          );
        }}</PublicSpecialties>
      </Suspense>

      <section aria-labelledby="doctors-title" className={`${container} py-9 md:py-11`}>
        <h2 id="doctors-title" className={heading}>Meet our doctors</h2>
        <div className="mt-5">
          <Suspense fallback={<p role="status">Loading doctors…</p>}><FeaturedDoctors /></Suspense>
        </div>
      </section>

      <section aria-labelledby="faq-title" className={`${container} grid gap-5 py-9 md:grid-cols-[1fr_2fr] md:gap-10 md:py-12`}>
        <div>
          <h2 id="faq-title" className={heading}>Frequently asked questions</h2>
          <Link href="/contact" className={`${textLink} mt-2 min-h-11 hover:underline`}>
            Contact UHC <Icon name="arrowRight" className="h-4 w-4" />
          </Link>
        </div>
        <div className="border-t border-slate-200">
          {faqs.map(({ q, a }) => (
            <details key={q} className="group border-b border-slate-200">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-3 text-sm font-semibold text-brand-navy hover:text-brand-blue [&::-webkit-details-marker]:hidden">
                {q} <Icon name="chevronDown" className="h-4 w-4 shrink-0 group-open:rotate-180" />
              </summary>
              <p className="pb-4 text-sm leading-relaxed text-slate-600">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
