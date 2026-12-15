import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { FeaturedDoctors, PublicSpecialties, specialtyIcon } from "@/features/doctors/PublicCatalog";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Testimonials } from "@/features/home/Testimonials";

export const metadata: Metadata = {
  title: "Consult a doctor",
  description: "Find a dentist or another specialist at Unified Health Clinics in Gurugram. Explore online consultations and in-clinic visits.",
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
  dentistry: "/consult/specialities/dentistry.webp",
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
  dentistry: "Check-ups and oral care",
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
    points: ["Video call from phone or laptop", "Good for follow-ups and reports", "No travel, no waiting room"],
    cta: "Find online doctors",
  },
  {
    href: "/doctors?mode=in_clinic",
    image: "/consult/clinic-doctor.webp",
    alt: "A doctor smiling while talking to a patient across a desk",
    icon: "stethoscope",
    title: "Visit our Gurugram clinic",
    points: ["When the doctor needs to examine you", "DLF Alameda Central, Sector 73", "Reception helps you on arrival"],
    cta: "Find in-clinic doctors",
  },
];

const trustPoints: { icon: IconName; title: string; text: string }[] = [
  { icon: "shield", title: "Verified doctors", text: "Registration checked" },
  { icon: "rupee", title: "Fees shown upfront", text: "No surprises at booking" },
  { icon: "video", title: "Video or in-clinic", text: "Choose what suits you" },
  { icon: "users", title: "Reception support", text: "Help at every step" },
];

const bookingSteps: { icon: IconName; title: string; text: string }[] = [
  { icon: "search", title: "Choose a doctor", text: "Pick a speciality and see verified doctors with their fees." },
  { icon: "calendar", title: "Pick a time", text: "Select online or in-clinic, then an open slot that suits you." },
  { icon: "file", title: "Review and request", text: "Check the details, accept the booking terms and send your request." },
  { icon: "check", title: "Doctor confirms", text: "You are notified once the doctor or reception confirms your visit." },
  { icon: "video", title: "Join or visit", text: "Join from your dashboard, or check in at the clinic with your reference." },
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
      {/* Hero banner */}
      <section aria-labelledby="consult-title" className="relative isolate overflow-hidden bg-brand-navy">
        <Image
          src="/consult/hero-laptop-call.webp"
          alt="A patient talking to a doctor on a laptop video call"
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[70%_center]"
        />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-navy/95 via-brand-navy/70 to-brand-navy/10 max-md:bg-gradient-to-t max-md:from-brand-navy/95 max-md:via-brand-navy/75 max-md:to-brand-navy/30" />
        <div className={`${container} flex min-h-[30rem] items-center py-14 max-md:items-end md:min-h-[34rem] md:py-20`}>
          <div className="min-w-0 max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide text-white uppercase ring-1 ring-white/30 backdrop-blur">
              <Icon name="shield" className="h-3.5 w-3.5" /> Verified UHC doctors
            </span>
            <h1 id="consult-title" className="mt-4 text-[2.375rem] leading-[1.1] font-bold text-balance text-white sm:text-5xl lg:text-[3.5rem]">
              Talk to a doctor without leaving home
            </h1>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-blue-50">
              Book a video consultation with a UHC specialist or visit our clinic in Gurugram.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/doctors?mode=online" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 font-semibold text-brand-navy shadow-sm hover:bg-surface">
                <Icon name="video" className="h-5 w-5 text-brand-blue" /> Online consultation
              </Link>
              <Link href="/doctors?mode=in_clinic" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/60 bg-white/10 px-6 font-semibold text-white backdrop-blur hover:bg-white/20">
                <Icon name="mapPin" className="h-5 w-5" /> In-clinic visit
              </Link>
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm text-blue-100">
              <Icon name="check" className="h-4 w-4 shrink-0 text-brand-teal" />
              Every doctor&apos;s registration is checked before they are listed.
            </p>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section aria-label="Why book with UHC" className="border-b border-slate-200 bg-white">
        <ul className={`${container} grid grid-cols-2 gap-x-6 gap-y-4 py-5 lg:grid-cols-4`}>
          {trustPoints.map((point) => (
            <li key={point.title} className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface text-brand-teal-dark">
                <Icon name={point.icon} className="h-5 w-5" />
              </span>
              <span className="min-w-0 text-sm leading-snug">
                <span className="block font-semibold text-brand-navy">{point.title}</span>
                <span className="block text-slate-600">{point.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* How to book */}
      <section aria-labelledby="how-title" className={`${container} pt-12 pb-10 md:pt-14 md:pb-12`}>
        <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-sky-50 via-white to-teal-50 p-6 sm:p-8 lg:p-10">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
            <div className="max-w-2xl">
              <h2 id="how-title" className={heading}>Book an appointment in 5 simple steps</h2>
              <p className="mt-2 text-slate-600">From choosing a doctor to the consultation, it takes only a few minutes.</p>
            </div>
            <a href="#consult-doctors" className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-lg bg-brand-blue px-7 font-semibold text-white shadow-sm hover:bg-brand-blue-dark">
              <Icon name="calendar" className="h-5 w-5" /> Book appointment
            </a>
          </div>
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {bookingSteps.map((step, index) => (
              <li key={step.title} className="relative sm:max-lg:last:col-span-2">
                <div className="flex h-full flex-col rounded-2xl bg-white p-5 shadow-[0_8px_24px_-14px_rgba(11,46,89,0.35)] ring-1 ring-slate-200/80">
                  <div className="flex items-start justify-between">
                    <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-blue text-white shadow-sm">
                      <Icon name={step.icon} className="h-6 w-6" />
                    </span>
                    <span aria-hidden="true" className="text-4xl leading-none font-bold text-slate-200 tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-brand-navy"><span className="sr-only">Step {index + 1}: </span>{step.title}</h3>
                  <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-slate-700">{step.text}</p>
                </div>
                {index < bookingSteps.length - 1 && (
                  <span aria-hidden="true" className="absolute top-1/2 -right-[1.625rem] z-10 hidden h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white text-brand-teal-dark shadow ring-1 ring-slate-200 lg:grid">
                    <Icon name="arrowRight" className="h-4 w-4" />
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Specialities */}
      <section aria-labelledby="specialities-title" className={`${container} py-14 md:py-16`}>
        <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <h2 id="specialities-title" className={heading}>Choose a speciality</h2>
            <p className="mt-2 text-slate-600">Dentistry is our main speciality. Explore dental care and other specialities at UHC.</p>
          </div>
          <Link href="/doctors" className={textLink}>All doctors <Icon name="arrowRight" className="h-4 w-4" /></Link>
        </div>
        <Suspense>
          <PublicSpecialties>{(specialties) => (
            specialties.length === 0 ? <p className="text-sm text-slate-600">Specialities will appear here when available.</p> : (
              <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                {specialties.slice(0, 4).map(({ slug, name }) => (
                  <li key={slug} className="min-w-0">
                    <Link href={`/doctors?specialization=${encodeURIComponent(slug)}`} className="group relative block h-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-brand-blue/50 hover:shadow-lg">
                      <div className="relative aspect-[16/9] overflow-hidden bg-surface">
                        {specialityPhotos[slug] ? (
                          <Image src={specialityPhotos[slug]} alt="" fill sizes="(max-width: 1023px) 50vw, 300px" className="object-cover transition duration-500 group-hover:scale-105" />
                        ) : (
                          <span className="grid h-full place-items-center text-brand-blue"><Icon name={specialtyIcon(slug)} className="h-9 w-9" /></span>
                        )}
                        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-brand-navy/30 to-transparent" />
                        <span aria-hidden="true" className="absolute bottom-2.5 left-2.5 grid h-8 w-8 place-items-center rounded-full bg-white/95 text-brand-blue shadow-sm">
                          <Icon name={specialtyIcon(slug)} className="h-4 w-4" />
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 px-3.5 py-3 sm:px-4">
                        <div className="min-w-0">
                          <h3 className="truncate font-bold text-brand-navy">{name}</h3>
                          {specialityNotes[slug] && <p className="mt-0.5 line-clamp-2 text-xs text-slate-600 sm:line-clamp-1 sm:text-[0.8125rem]">{specialityNotes[slug]}</p>}
                        </div>
                        <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface text-brand-blue transition group-hover:bg-brand-blue group-hover:text-white">
                          <Icon name="arrowRight" className="h-4 w-4" />
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )
          )}</PublicSpecialties>
        </Suspense>
      </section>

      {/* Doctors */}
      <section id="consult-doctors" aria-labelledby="doctors-title" className="scroll-mt-20 border-t border-slate-200 bg-surface py-14 md:py-16">
        <div className={container}>
          <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <h2 id="doctors-title" className={heading}>Doctors you can consult</h2>
            <Link href="/doctors" className={textLink}>See all doctors <Icon name="arrowRight" className="h-4 w-4" /></Link>
          </div>
          <Suspense fallback={<p role="status">Loading doctors…</p>}><FeaturedDoctors /></Suspense>
        </div>
      </section>

      {/* Online or in clinic */}
      <section aria-labelledby="modes-title" className="py-12 md:py-14">
        <div className={container}>
          <h2 id="modes-title" className={`${heading} mb-6`}>Online or in the clinic?</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {modes.map((mode) => (
              <article key={mode.title} className="group relative isolate flex min-h-[19rem] overflow-hidden rounded-2xl bg-brand-navy shadow-md md:min-h-[17rem]">
                <Image src={mode.image} alt={mode.alt} fill sizes="(max-width: 767px) 100vw, 600px" className="-z-20 object-cover transition duration-700 group-hover:scale-105" />
                <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-navy/90 via-brand-navy/45 to-transparent max-md:bg-gradient-to-t max-md:from-brand-navy/90 max-md:via-brand-navy/40 max-md:to-transparent" />
                <div className="flex w-full flex-col justify-end p-6 md:max-w-[26rem] md:justify-center md:p-7">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/15 text-white ring-1 ring-white/30 backdrop-blur">
                    <Icon name={mode.icon} className="h-5 w-5" />
                  </span>
                  <h3 className="mt-3 text-xl font-bold text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.35)]">{mode.title}</h3>
                  <ul className="mt-3 space-y-1.5">
                    {mode.points.map((point) => (
                      <li key={point} className="flex gap-2 text-sm text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.4)]">
                        <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-brand-teal" /> {point}
                      </li>
                    ))}
                  </ul>
                  <Link href={mode.href} className="mt-5 inline-flex min-h-11 w-fit items-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-brand-navy hover:bg-surface">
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

      {/* Testimonials */}
      <Suspense fallback={null}>
        <Testimonials />
      </Suspense>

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
      {/* For doctors: Rent a Clinic */}
      <section aria-labelledby="doctor-cta-title" className={`${container} pb-14 md:pb-16`}>
        <div className="relative isolate overflow-hidden rounded-3xl bg-brand-navy">
          <Image src="/home/banner-practice.webp" alt="" fill sizes="(max-width: 1280px) 100vw, 1216px" className="-z-20 object-cover" />
          <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-navy via-brand-navy/90 to-brand-navy/60 max-md:from-brand-navy/95 max-md:to-brand-navy/70" />
          <div className="grid gap-8 px-6 py-10 md:grid-cols-[minmax(0,1.4fr)_auto] md:items-center md:px-12 md:py-12">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide text-white uppercase ring-1 ring-white/30">
                <Icon name="stethoscope" className="h-3.5 w-3.5" /> For doctors
              </span>
              <h2 className="mt-4 text-[1.75rem] leading-tight font-bold text-balance text-white md:text-[2.125rem]">Are you a doctor?</h2>
              <p className="mt-3 max-w-xl text-blue-100">Find a furnished clinic at UHC Gurugram and run your own practice, with reception and appointment booking taken care of.</p>
              <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white">
                {["Furnished, ready-to-use rooms", "Reception and booking support", "Flexible rental terms"].map((point) => (
                  <li key={point} className="flex items-center gap-2"><Icon name="check" className="h-4 w-4 text-brand-teal" /> {point}</li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row md:flex-col">
              <Link href="/clinics" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 font-semibold text-brand-navy hover:bg-surface">
                <Icon name="building" className="h-5 w-5" /> Work with us
              </Link>
              <Link href="/contact" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/60 bg-white/10 px-6 font-semibold text-white backdrop-blur hover:bg-white/20">
                Talk to us <Icon name="arrowRight" className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
      {/* Sticky booking bar (phones only) */}
      <div className="sticky bottom-0 z-30 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur md:hidden">
        <a href="#consult-doctors" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-blue font-semibold text-white shadow-sm active:bg-brand-blue-dark">
          <Icon name="calendar" className="h-5 w-5" /> Book appointment
        </a>
      </div>
    </div>
  );
}
