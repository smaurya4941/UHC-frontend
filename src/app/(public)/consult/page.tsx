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

/*
 * Stock photos (Pexels licence, free for commercial use). Replace with the client's own photos when available.
 * public/consult: hero-laptop-call 4225920, online-doctor 7195091, clinic-doctor 7579831.
 * public/consult/specialities: cardiology 8460089, dermatology 7446661, ent 7179255, general-medicine 39192358,
 *   neurology 4226123, ophthalmology 6749698, orthopaedics 7446985, paediatrics 5998455.
 */

const container = "mx-auto w-full max-w-7xl px-5 md:px-8";
const heading = "text-[1.75rem] leading-tight font-bold text-brand-navy md:text-[2.125rem]";
const textLink = "inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-blue hover:underline";

const specialityPhotos: Record<string, string> = {
  cardiology: "/consult/specialities/cardiology.webp",
  dermatology: "/consult/specialities/dermatology.webp",
  ent: "/consult/specialities/ent.webp",
  "general-medicine": "/consult/specialities/general-medicine.webp",
  neurology: "/consult/specialities/neurology.webp",
  ophthalmology: "/consult/specialities/ophthalmology.webp",
  orthopaedics: "/consult/specialities/orthopaedics.webp",
  paediatrics: "/consult/specialities/paediatrics.webp",
};

/** One line on what each speciality looks after; unknown slugs show no line. */
const specialityNotes: Record<string, string> = {
  cardiology: "BP, chest pain, heart check-ups",
  dermatology: "Skin, hair, nails and acne",
  ent: "Ear, nose, throat and sinus",
  "general-medicine": "Fever, infections, diabetes, thyroid",
  neurology: "Headaches, migraine, nerve problems",
  ophthalmology: "Eye checks, vision, eye infections",
  orthopaedics: "Joint, back, bone and sports injuries",
  paediatrics: "Care for babies and children",
};

const modes: { href: string; image: string; alt: string; icon: IconName; title: string; points: string[]; cta: string }[] = [
  {
    href: "/doctors?mode=online",
    image: "/consult/online-doctor.webp",
    alt: "A doctor wearing a headset talking to a patient on a laptop",
    icon: "video",
    title: "Online video consultation",
    points: ["Talk to the doctor on your phone or laptop", "Good for follow-ups, reports and most first questions", "No travel and no waiting room"],
    cta: "Find online doctors",
  },
  {
    href: "/doctors?mode=in_clinic",
    image: "/consult/clinic-doctor.webp",
    alt: "A doctor smiling while talking to a patient across a desk",
    icon: "stethoscope",
    title: "Visit at UHC Tower",
    points: ["When the doctor needs to examine you", "UHC Tower, Sector 62, Noida", "Reception helps you on arrival"],
    cta: "Find in-clinic doctors",
  },
];

const checklist: { icon: IconName; title: string; text: string }[] = [
  { icon: "wifi", title: "A steady connection", text: "Wi-Fi or good mobile data, on a phone or laptop with a camera." },
  { icon: "home", title: "A quiet, well-lit room", text: "So the doctor can see and hear you clearly." },
  { icon: "file", title: "Your reports and medicines", text: "Keep old prescriptions and test reports close by." },
  { icon: "clock", title: "Join a few minutes early", text: "The join link appears in your dashboard before the call." },
];

const faqs = [
  { q: "How do I know a doctor is verified?", a: "UHC checks each doctor's medical registration and qualifications before their profile is published." },
  { q: "Where can I see fees and available times?", a: "Every doctor's profile shows the fee for online and in-clinic visits, and the open times for each date." },
  { q: "Do I pay online?", a: "No. UHC does not take card or UPI payments on the website. Reception will tell you how to pay for your appointment." },
  { q: "Which is better, online or in-clinic?", a: "Online works well for follow-ups, reports and most first questions. If the doctor needs to examine you, they will ask you to visit the clinic." },
  { q: "Is this for emergencies?", a: "No. For a medical emergency, call 112 or go to the nearest emergency department." },
];

export default function ConsultPage() {
  return (
    <div className="bg-white text-slate-800">
      {/* Hero */}
      <section aria-labelledby="consult-title" className="bg-surface">
        <div className={`${container} grid gap-8 py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] md:items-center md:py-14 lg:gap-14`}>
          <div className="min-w-0">
            <h1 id="consult-title" className="max-w-xl text-[2.375rem] leading-[1.1] font-bold text-balance text-brand-navy sm:text-5xl">
              Talk to a doctor without leaving home
            </h1>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-slate-700">
              Video consultations with UHC specialists. If you need an examination, book a visit at our Noida clinic instead.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/doctors?mode=online" className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-brand-blue px-6 font-semibold text-white hover:bg-brand-blue-dark">
                <Icon name="video" className="h-5 w-5" /> Find an online doctor
              </Link>
              <Link href="/doctors?mode=in_clinic" className="inline-flex min-h-12 items-center rounded-lg border border-slate-300 bg-white px-6 font-semibold text-brand-navy hover:border-brand-blue">
                Book a clinic visit
              </Link>
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm text-slate-600">
              <Icon name="shield" className="h-4 w-4 shrink-0 text-brand-teal-dark" />
              Every doctor&apos;s registration is checked before they are listed.
            </p>
          </div>

          <div className="relative aspect-[3/2] overflow-hidden rounded-2xl">
            <Image
              src="/consult/hero-laptop-call.webp"
              alt="A patient talking to a doctor on a laptop video call"
              fill
              priority
              sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 620px"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Specialities */}
      <section aria-labelledby="specialities-title" className={`${container} py-14 md:py-16`}>
        <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <h2 id="specialities-title" className={heading}>Choose a speciality</h2>
            <p className="mt-2 text-slate-600">See the doctors, their fees and open times.</p>
          </div>
          <Link href="/doctors" className={textLink}>All doctors <Icon name="arrowRight" className="h-4 w-4" /></Link>
        </div>
        <Suspense>
          <PublicSpecialties>{(specialties) => (
            specialties.length === 0 ? <p className="text-sm text-slate-600">Specialities will appear here when available.</p> : (
              <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {specialties.map(({ slug, name }) => (
                  <li key={slug} className="min-w-0">
                    <Link href={`/doctors?specialization=${encodeURIComponent(slug)}`} className="group block h-full overflow-hidden rounded-xl border border-slate-200 bg-white hover:border-brand-blue hover:shadow-md">
                      <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                        {specialityPhotos[slug] ? (
                          <Image src={specialityPhotos[slug]} alt="" fill sizes="(max-width: 1023px) 50vw, 300px" className="object-cover transition duration-500 group-hover:scale-105" />
                        ) : (
                          <span className="grid h-full place-items-center text-brand-blue"><Icon name={specialtyIcon(slug)} className="h-10 w-10" /></span>
                        )}
                      </div>
                      <div className="p-3 sm:p-4">
                        <h3 className="font-bold text-brand-navy">{name}</h3>
                        {specialityNotes[slug] && <p className="mt-0.5 text-xs leading-snug text-slate-600 sm:text-sm">{specialityNotes[slug]}</p>}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )
          )}</PublicSpecialties>
        </Suspense>
      </section>

      {/* Online or in clinic */}
      <section aria-labelledby="modes-title" className="border-y border-slate-200 bg-surface py-14 md:py-16">
        <div className={container}>
          <h2 id="modes-title" className={`${heading} mb-7`}>Online or in the clinic?</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {modes.map((mode) => (
              <article key={mode.title} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="relative aspect-[16/9]">
                  <Image src={mode.image} alt={mode.alt} fill sizes="(max-width: 767px) 100vw, 600px" className="object-cover" />
                </div>
                <div className="flex flex-1 flex-col p-6 md:p-7">
                  <h3 className="flex items-center gap-2.5 text-xl font-bold text-brand-navy">
                    <Icon name={mode.icon} className="h-6 w-6 text-brand-teal-dark" /> {mode.title}
                  </h3>
                  <ul className="mt-4 space-y-2.5">
                    {mode.points.map((point) => (
                      <li key={point} className="flex gap-2.5 text-slate-700">
                        <Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-brand-teal-dark" /> {point}
                      </li>
                    ))}
                  </ul>
                  <Link href={mode.href} className="mt-6 inline-flex min-h-11 w-fit items-center gap-2 rounded-lg bg-brand-blue px-5 text-sm font-semibold text-white hover:bg-brand-blue-dark">
                    {mode.cta} <Icon name="arrowRight" className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Before a video call */}
      <section aria-labelledby="checklist-title" className={`${container} py-14 md:py-16`}>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-14">
          <div>
            <h2 id="checklist-title" className={heading}>Before your video call</h2>
            <p className="mt-3 text-slate-600">A few small things make the consultation smoother for you and the doctor.</p>
          </div>
          <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {checklist.map((item) => (
              <li key={item.title} className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-surface text-brand-blue">
                  <Icon name={item.icon} className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-semibold text-brand-navy">{item.title}</span>
                  <span className="mt-0.5 block text-sm text-slate-600">{item.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Concerns */}
      <Suspense>
        <PublicSpecialties>{(specialties) => {
          const concerns = CONCERNS.filter((concern) => specialties.some((specialty) => specialty.slug === concern.spec));
          if (!concerns.length) return null;
          return (
            <section aria-labelledby="concerns-title" className={`${container} pb-14 md:pb-16`}>
              <div className="rounded-2xl border border-slate-200 p-6 md:p-8">
                <h2 id="concerns-title" className="text-xl font-bold text-brand-navy">Not sure which speciality? Start with your concern.</h2>
                <ul className="mt-5 flex flex-wrap gap-2.5">
                  {concerns.map((concern) => (
                    <li key={concern.title}>
                      <Link href={`/doctors?specialization=${concern.spec}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-300 bg-white px-4 text-sm font-medium text-brand-navy hover:border-brand-blue hover:bg-surface">
                        <Icon name={specialtyIcon(concern.spec)} className="h-4 w-4 text-brand-blue" />
                        {concern.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          );
        }}</PublicSpecialties>
      </Suspense>

      {/* Doctors */}
      <section aria-labelledby="doctors-title" className="border-t border-slate-200 bg-surface py-14 md:py-16">
        <div className={container}>
          <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <h2 id="doctors-title" className={heading}>Doctors you can consult</h2>
            <Link href="/doctors" className={textLink}>See all doctors <Icon name="arrowRight" className="h-4 w-4" /></Link>
          </div>
          <Suspense fallback={<p role="status">Loading doctors…</p>}><FeaturedDoctors /></Suspense>
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-title" className={`${container} grid gap-6 py-14 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-12 md:py-16`}>
        <div>
          <h2 id="faq-title" className={heading}>Questions people ask</h2>
          <p className="mt-3 text-slate-600">Something else? Reception can help.</p>
          <Link href="/contact" className={`${textLink} mt-1`}>
            Contact UHC <Icon name="arrowRight" className="h-4 w-4" />
          </Link>
        </div>
        <div className="border-t border-slate-200">
          {faqs.map(({ q, a }) => (
            <details key={q} className="group border-b border-slate-200">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 py-3 font-semibold text-brand-navy hover:text-brand-blue [&::-webkit-details-marker]:hidden">
                {q} <Icon name="chevronDown" className="h-5 w-5 shrink-0 transition group-open:rotate-180" />
              </summary>
              <p className="pb-5 leading-relaxed text-slate-600">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
