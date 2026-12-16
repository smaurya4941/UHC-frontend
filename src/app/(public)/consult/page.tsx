import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { FaqAccordion } from "@/components/premium/Blocks";
import { ConsultationTrustStrip } from "@/components/premium/ConsultationTrustStrip";
import { ButtonLink } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { BookingSteps } from "@/features/doctors/BookingSteps";
import { DoctorSearch } from "@/features/doctors/DoctorSearch";
import { FeaturedDoctors } from "@/features/doctors/PublicCatalog";
import { SpecialityCarousel } from "@/features/doctors/SpecialityCarousel";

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
      <section aria-labelledby="consult-title" className="relative isolate overflow-hidden bg-brand-navy">
        <Image
          src="/consult/hero-laptop-call.webp"
          alt="A patient talking to a doctor on a laptop video call"
          fill
          preload
          sizes="100vw"
          className="-z-20 object-cover object-[70%_center]"
        />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-brand-navy/95 via-brand-navy/75 to-brand-navy/30 md:bg-linear-to-r md:to-brand-navy/10" />
        <div className={`${container} flex min-h-[30rem] items-end py-14 md:min-h-[34rem] md:items-center md:py-20`}>
          <div className="max-w-[34rem]">
            <h1 id="consult-title" className="text-[2.375rem] leading-[1.05] font-bold text-balance text-white sm:text-5xl lg:text-[3.5rem]">
              Consult a doctor online or in clinic
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-blue-50 sm:text-lg">
              Find a UHC doctor, compare fees and choose a time for a video consultation or a visit to our Gurugram clinic.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row md:flex-wrap">
              <ButtonLink href="/doctors?mode=online" variant="white" size="lg">
                <Icon name="video" className="size-5 shrink-0 text-brand-blue" /> Online consultation
              </ButtonLink>
              <Link href="/doctors?mode=in_clinic" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-white/60 bg-white/10 px-6 py-3 font-semibold text-white backdrop-blur hover:bg-white/20">
                <Icon name="mapPin" className="size-5 shrink-0" /> In-clinic visit
              </Link>
            </div>
          </div>
        </div>
      </section>

      <ConsultationTrustStrip />

      <section id="consult-doctors" aria-labelledby="doctors-title" className="scroll-mt-24 py-12 md:py-16">
        <div className={container}>
          <div className="mb-7">
            <div className="flex items-center justify-between gap-3">
              <h2 id="doctors-title" className={`${heading} max-[419px]:text-xl`}>Doctors you can consult</h2>
              <Link href="/doctors" className={`${textLink} shrink-0 whitespace-nowrap`}>See all doctors <Icon name="arrowRight" className="size-4 shrink-0" /></Link>
            </div>
            <div className="mt-2 grid items-center gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)]">
              <p className="text-slate-600">Compare specialities, fees and upcoming appointments.</p>
              <DoctorSearch />
            </div>
          </div>
          <Suspense fallback={<p role="status">Loading doctors…</p>}><FeaturedDoctors /></Suspense>
        </div>
      </section>

      <section aria-labelledby="how-title" className="bg-linear-to-b from-white to-surface py-12 md:py-16">
        <div className={container}>
          <BookingSteps
            headingId="how-title"
            href="#consult-doctors"
            descriptions={[
              "Pick a speciality and compare verified doctors and their consultation fees.",
              "Choose video or in-clinic, select a time, and review the booking terms before sending your request.",
              "Once confirmed, join from your dashboard or check in at the clinic with your booking reference.",
            ]}
          />
        </div>
      </section>

      <section aria-labelledby="specialities-title" className="bg-surface py-12 md:py-16">
        <div className={container}>
          <div className="mb-5">
            <div className="flex items-center justify-between gap-3">
              <h2 id="specialities-title" className={`${heading} max-[419px]:text-xl`}>Choose a speciality</h2>
              <Link href="/doctors" className={`${textLink} shrink-0 whitespace-nowrap`}>All doctors <Icon name="arrowRight" className="size-4 shrink-0" /></Link>
            </div>
            <p className="mt-1 text-slate-600">Dentistry is our main speciality. Explore dental care and other specialities at UHC.</p>
          </div>
          <Suspense fallback={<p role="status" className="text-sm text-slate-600">Loading specialities…</p>}>
            <SpecialityCarousel labelledBy="specialities-title" />
          </Suspense>
        </div>
      </section>

      <section aria-labelledby="modes-title" className="bg-linear-to-b from-surface to-white py-12 md:py-16">
        <div className={container}>
          <h2 id="modes-title" className={`${heading} mb-6`}>Online or in the clinic?</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {modes.map((mode) => (
              <article key={mode.title} className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-soft">
                <div className="relative aspect-[2/1] overflow-hidden bg-surface">
                  <Image src={mode.image} alt={mode.alt} fill sizes="(max-width: 767px) 100vw, 600px" className="object-cover" />
                </div>
                <div className="flex flex-1 flex-col px-5 pt-5 pb-4 sm:px-6">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface text-brand-teal-dark">
                      <Icon name={mode.icon} className="size-5" />
                    </span>
                    <h3 className="text-xl leading-snug font-bold text-brand-navy">{mode.title}</h3>
                  </div>
                  <ul className="mt-3 mb-2 space-y-1.5">
                    {mode.points.map((point) => (
                      <li key={point} className="flex gap-2 text-sm text-slate-700">
                        <Icon name="check" className="mt-0.5 size-4 shrink-0 text-brand-teal-dark" /> {point}
                      </li>
                    ))}
                  </ul>
                  <Link href={mode.href} className={`${textLink} mt-auto w-fit`}>
                    {mode.cta} <Icon name="arrowRight" className="size-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="checklist-title" className={`${container} py-10 md:py-14`}>
        <div className="rounded-3xl bg-surface p-5 sm:p-8">
          <h2 id="checklist-title" className={`${heading} mb-5`}>Before your video call</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {checklist.map((item) => (
              <li key={item.title} className="flex items-start gap-3 rounded-2xl bg-white p-4 shadow-sm">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface text-brand-teal-dark">
                  <Icon name={item.icon} className="size-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-brand-navy">{item.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="faq-title" className="bg-linear-to-b from-white via-surface to-white py-12 md:py-16">
        <div className={container}>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <div>
              <h2 id="faq-title" className={heading}>Questions people ask</h2>
              <p className="mt-2 text-slate-600">Something else? Reception can help.</p>
            </div>
            <Link href="/contact" className={textLink}>
              Contact UHC <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          </div>
          <FaqAccordion items={faqs} />
        </div>
      </section>

      <section aria-labelledby="doctor-cta-title" className={`${container} pb-12 md:pb-16`}>
        <div className="grid items-stretch overflow-hidden rounded-3xl bg-surface md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="relative aspect-[2/1] min-h-44 bg-blue-50 md:aspect-auto">
            <Image src="/home/banner-practice.webp" alt="" fill sizes="(max-width: 767px) 100vw, 550px" className="object-cover" />
          </div>
          <div className="p-6 md:p-8 lg:p-10">
            <h2 id="doctor-cta-title" className={heading}>Are you a doctor?</h2>
            <p className="mt-3 max-w-xl text-slate-700">Find a furnished clinic at UHC Gurugram and run your own practice, with reception and appointment booking taken care of.</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              {["Furnished, ready-to-use rooms", "Reception and booking support", "Flexible rental terms"].map((point) => (
                <li key={point} className="flex items-center gap-2"><Icon name="check" className="size-4 shrink-0 text-brand-teal-dark" /> {point}</li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
              <ButtonLink href="/clinics">
                <Icon name="building" className="size-4" /> Work with us
              </ButtonLink>
              <Link href="/contact" className={textLink}>
                Talk to us <Icon name="arrowRight" className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
      <div className="sticky bottom-0 z-30 bg-white/95 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_-18px_rgba(11,46,89,0.4)] backdrop-blur md:hidden">
        <ButtonLink href="#consult-doctors" size="lg" className="w-full">
          <Icon name="calendar" className="size-5" /> Book appointment
        </ButtonLink>
      </div>
    </div>
  );
}
