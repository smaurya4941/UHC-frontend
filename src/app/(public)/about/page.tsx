import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Container } from "@/components/premium/Section";
import { beginnerFeatures } from "@/features/rentals/clinicFeatureData";
import { getSiteInfo } from "@/lib/site";

export const metadata: Metadata = {
  title: "About UHC",
  description: "Unified Health Clinics brings verified doctors and professionally managed clinic spaces together at DLF Alameda Central in Gurugram.",
};

const heading = "text-[1.75rem] leading-tight font-bold text-brand-navy md:text-[2.125rem]";

const reasons: { icon: IconName; title: string; text: string }[] = [
  { icon: "shield", title: "Verified doctors", text: "We check each doctor's registration and qualifications before their profile is published." },
  { icon: "video", title: "Video or in-clinic", text: "See a doctor online or visit us in Gurugram, with one patient account for both." },
  { icon: "rupee", title: "Fees shown upfront", text: "Compare fees, consultation modes and open times before you request an appointment." },
  { icon: "lock", title: "Your details stay private", text: "Appointment and health details are handled inside your patient portal." },
];

const offers: { icon: IconName; title: string; text: string; href: string; cta: string }[] = [
  {
    icon: "stethoscope",
    title: "Consult a Doctor",
    text: "Search by concern or speciality, pick a time and request a video consultation or an in-clinic appointment. Dentistry is our main speciality.",
    href: "/doctors",
    cta: "Find a doctor",
  },
  {
    icon: "building",
    title: "Rent a Clinic",
    text: "Doctors can rent ready-to-use clinic rooms by the month, with appointment coordination and administrative support from the UHC team.",
    href: "/clinics",
    cta: "Explore clinic spaces",
  },
];

const steps = [
  ["Choose a doctor", "Search by concern or speciality and compare fees."],
  ["Pick a time", "Open slots are shown for video calls and clinic visits."],
  ["Get confirmed", "The clinic confirms your request and shares the details."],
];

export default async function AboutPage() {
  const { address, tagline } = await getSiteInfo();
  return (
    <>
      <section className="relative isolate overflow-hidden bg-brand-navy py-14 text-white md:py-20">
        <Image src="/home/banner-practice.webp" alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-navy via-brand-navy/90 to-brand-navy/60" />
        <Container>
          <p className="text-sm font-semibold tracking-wide text-brand-teal uppercase">About UHC</p>
          <h1 className="mt-3 max-w-3xl text-[2.25rem] leading-[1.1] font-bold text-balance sm:text-5xl">{tagline}</h1>
          <p className="mt-4 max-w-2xl text-lg text-blue-100">
            Unified Health Clinics brings verified doctors and professionally managed clinic spaces together at DLF Alameda Central in Gurugram.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/doctors" size="lg">Find a doctor <Icon name="arrowRight" className="h-4 w-4" /></ButtonLink>
            <ButtonLink href="/clinics" variant="secondary" size="lg">Work with us</ButtonLink>
          </div>
        </Container>
      </section>

      <section aria-labelledby="who-title" className="py-14 md:py-16">
        <Container className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
          <div>
            <h2 id="who-title" className={heading}>Who we are</h2>
            <p className="mt-4 max-w-2xl text-slate-700">
              UHC is a clinic in Gurugram that connects patients with doctors in two ways: online by video, and in person at our premises. The same team also gives practising doctors a place to see their own patients.
            </p>
            <p className="mt-3 max-w-2xl text-slate-700">
              We run the front desk, the appointment coordination and the rooms, so doctors can focus on patients and patients can find a doctor without phone calls back and forth.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-surface p-6">
            <h3 className="text-lg font-bold text-brand-navy">Find us</h3>
            <p className="mt-3 flex items-start gap-2.5 text-slate-700">
              <Icon name="mapPin" className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue" /> {address}
            </p>
            <ButtonLink href="/contact" variant="secondary" className="mt-5">Contact UHC <Icon name="arrowRight" className="h-4 w-4" /></ButtonLink>
          </div>
        </Container>
      </section>

      <section aria-labelledby="why-title" className="border-t border-slate-200 bg-surface py-14 md:py-16">
        <Container>
          <div className="mb-8">
            <h2 id="why-title" className={`${heading} whitespace-nowrap`}>Why UHC</h2>
            <p className="mt-2 text-slate-600">What you can expect when you book or work with us.</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {reasons.map((item) => (
              <li key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-surface text-brand-teal-dark">
                  <Icon name={item.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-semibold text-brand-navy">{item.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="offer-title" className="py-14 md:py-16">
        <Container>
          <div className="mb-8">
            <h2 id="offer-title" className={`${heading} whitespace-nowrap`}>What we offer</h2>
            <p className="mt-2 text-slate-600">One place for patients and one for doctors.</p>
          </div>
          <ul className="grid gap-5 md:grid-cols-2">
            {offers.map((offer) => (
              <li key={offer.title} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-blue text-white">
                  <Icon name={offer.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-xl font-bold text-brand-navy">{offer.title}</h3>
                <p className="mt-2 flex-1 text-slate-600">{offer.text}</p>
                <ButtonLink href={offer.href} variant="secondary" className="mt-5 self-start">
                  {offer.cta} <Icon name="arrowRight" className="h-4 w-4" />
                </ButtonLink>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="facilities-title" className="border-y border-slate-200 bg-surface py-14 md:py-16">
        <Container>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <div>
              <h2 id="facilities-title" className={`${heading} whitespace-nowrap`}>Our facilities</h2>
              <p className="mt-2 text-slate-600">What every UHC clinic comes with, so you can start seeing patients on day one.</p>
            </div>
            <Link href="/clinics#facilities" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-blue hover:underline">
              Compare clinic types <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {beginnerFeatures.map(({ label, icon }) => (
              <li key={label} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-surface text-brand-teal-dark">
                  <Icon name={icon} className="h-5 w-5" />
                </span>
                <span className="min-w-0 text-sm leading-snug font-semibold text-brand-navy">{label}</span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="how-title" className="bg-brand-navy py-14 text-white md:py-16">
        <Container>
          <h2 id="how-title" className="text-[1.75rem] leading-tight font-bold whitespace-nowrap md:text-[2.125rem]">How booking works</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {steps.map(([title, text], index) => (
              <li key={title} className="flex gap-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-brand-teal text-sm font-bold text-brand-teal">{index + 1}</span>
                <span>
                  <span className="block font-semibold">{title}</span>
                  <span className="mt-1 block text-sm text-blue-100">{text}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-8 border-t border-white/15 pt-5 text-sm text-blue-100">
            UHC is not for emergencies. If you need urgent help, go to the nearest hospital or call your local emergency number.
          </p>
        </Container>
      </section>
    </>
  );
}
