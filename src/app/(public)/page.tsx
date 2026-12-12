import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { FeaturedDoctors, PublicSpecialties, specialtyIcon } from "@/features/doctors/PublicCatalog";
import { Icon } from "@/components/ui/Icon";
import { CONCERNS } from "@/lib/demo/catalog";
import { CLINICS, DEMO_CONTACT, fee } from "@/lib/demo/data";
import { getSiteInfo } from "@/lib/site";

/*
 * Stock photos (Pexels licence, free for commercial use). Replace with the client's own photos when available.
 * public/home: hero-consultation 39192382, online-consult 39192375, clinic-visit 6749742, clinic-lobby 8459996.
 * public/home/concerns: general-medicine 5207339, dermatology 7581573, paediatrics 39192341,
 *   cardiology 7659573, orthopaedics 7298429, ent 5206946.
 * public/clinics: clinic-room-teal 7789603.
 */

const container = "mx-auto w-full max-w-7xl px-5 md:px-8";
const heading = "text-[1.75rem] leading-tight font-bold text-brand-navy md:text-[2.125rem]";
const textLink = "inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-blue hover:underline";

/** Photo for each concern tile, keyed by specialization slug. */
const concernPhotos: Record<string, string> = {
  "general-medicine": "/home/concerns/general-medicine.webp",
  dermatology: "/home/concerns/dermatology.webp",
  paediatrics: "/home/concerns/paediatrics.webp",
  cardiology: "/home/concerns/cardiology.webp",
  orthopaedics: "/home/concerns/orthopaedics.webp",
  ent: "/home/concerns/ent.webp",
};

const popularSpecialities = ["dermatology", "paediatrics", "general-medicine", "cardiology"];

async function ReceptionPhone() {
  const site = await getSiteInfo();
  const phone = site.contact_phone || DEMO_CONTACT.contact_phone;

  return (
    <a href={`tel:${phone.replace(/\s/g, "")}`} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/40 px-5 font-semibold text-white hover:bg-white/10">
      <Icon name="phone" className="h-4 w-4" /> {phone}
    </a>
  );
}

function SectionHeader({ id, title, text, link }: { id: string; title: string; text?: string; link?: { href: string; label: string } }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div className="max-w-2xl">
        <h2 id={id} className={heading}>{title}</h2>
        {text && <p className="mt-2 text-slate-600">{text}</p>}
      </div>
      {link && (
        <Link href={link.href} className={textLink}>
          {link.label} <Icon name="arrowRight" className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export default function HomePage() {
  const availableClinics = CLINICS.filter((clinic) => clinic.status === "available");
  const startingRent = availableClinics.length ? Math.min(...availableClinics.map((clinic) => clinic.rent_minor)) : null;

  return (
    <>
      {/* Hero */}
      <section aria-labelledby="home-title" className="bg-surface">
        <div className={`${container} grid gap-8 py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] md:items-center md:py-14 lg:gap-14`}>
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-brand-teal-dark">
              <Icon name="mapPin" className="h-4 w-4 shrink-0" />
              UHC Tower, Sector 18, Noida
            </p>
            <h1 id="home-title" className="mt-3 max-w-xl text-[2.375rem] leading-[1.1] font-bold text-balance text-brand-navy sm:text-5xl">
              See a specialist online or at our Noida clinic
            </h1>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-slate-700">
              Video consultations and in-person visits with registered specialists. The fee and open times are on every profile.
            </p>

            <form action="/doctors" role="search" aria-label="Find a doctor" className="mt-6 flex max-w-xl flex-wrap gap-2 rounded-xl border border-slate-300 bg-white p-1.5 shadow-sm focus-within:border-brand-blue">
              <label className="flex min-h-12 min-w-0 flex-[1_1_11rem] items-center gap-2.5 px-3">
                <Icon name="search" className="h-5 w-5 shrink-0 text-slate-500" />
                <span className="sr-only">Doctor name or speciality</span>
                <input
                  name="q"
                  type="search"
                  placeholder="Doctor, speciality or symptom"
                  className="min-h-11 w-full min-w-0 text-base text-brand-navy placeholder:text-slate-500 focus-visible:outline-none"
                />
              </label>
              <button type="submit" aria-label="Search doctors" className="min-h-12 flex-[1_0_auto] rounded-lg bg-brand-blue px-6 text-sm font-semibold text-white hover:bg-brand-blue-dark sm:flex-none">
                Search
              </button>
            </form>

            <Suspense>
              <PublicSpecialties>{(specialties) => (
                <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
                  Often searched:
                  {specialties.filter(({ slug }) => popularSpecialities.includes(slug)).map(({ slug, name }) => (
                    <Link key={slug} href={`/doctors?specialization=${encodeURIComponent(slug)}`} className="inline-flex min-h-9 items-center font-semibold text-brand-blue hover:underline">
                      {name}
                    </Link>
                  ))}
                </p>
              )}</PublicSpecialties>
            </Suspense>
          </div>

          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
            <Image
              src="/home/hero-consultation.webp"
              alt="A doctor listening to a patient during a consultation"
              fill
              priority
              sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 620px"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Ways to get care: one large card and two smaller ones */}
      <section aria-labelledby="home-services" className={`${container} py-14 md:py-16`}>
        <SectionHeader id="home-services" title="How would you like to see a doctor?" />
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <Link href="/doctors?mode=online" className="group relative flex min-h-[22rem] flex-col justify-end overflow-hidden rounded-2xl lg:row-span-2 lg:min-h-full">
            <Image src="/home/online-consult.webp" alt="A doctor on a video call with a patient" fill sizes="(max-width: 1023px) 100vw, 680px" className="object-cover transition duration-500 group-hover:scale-[1.03]" />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/90 via-brand-navy/30 to-transparent" aria-hidden="true" />
            <div className="relative p-6 text-white md:p-8">
              <h3 className="text-2xl font-bold md:text-3xl">Consult online</h3>
              <p className="mt-2 max-w-md text-blue-50">A video call with a specialist from home. No travel, no waiting room.</p>
              <span className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-brand-navy">
                Find online doctors <Icon name="arrowRight" className="h-4 w-4" />
              </span>
            </div>
          </Link>

          {[
            { href: "/doctors?mode=in_clinic", image: "/home/clinic-visit.webp", alt: "A doctor and a patient during an in-person visit", title: "Visit the clinic", text: "In-person appointments at UHC Tower, Sector 18.", cta: "Find in-clinic doctors" },
            { href: "/clinics", image: "/home/clinic-lobby.webp", alt: "A clinic reception with a waiting area", title: "Rent a clinic", text: "For doctors: furnished rooms with a shared reception.", cta: "See available clinics" },
          ].map((card) => (
            <Link key={card.title} href={card.href} className="group grid overflow-hidden rounded-2xl border border-slate-200 bg-white sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)]">
              <div className="relative aspect-[16/10] sm:aspect-auto sm:min-h-52">
                <Image src={card.image} alt={card.alt} fill sizes="(max-width: 639px) 100vw, 260px" className="object-cover transition duration-500 group-hover:scale-[1.03]" />
              </div>
              <div className="flex flex-col p-5 md:p-6">
                <h3 className="text-xl font-bold text-brand-navy">{card.title}</h3>
                <p className="mt-1.5 text-slate-600">{card.text}</p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-brand-blue group-hover:underline">
                  {card.cta} <Icon name="arrowRight" className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Concerns with photos */}
      <Suspense>
        <PublicSpecialties>{(specialties) => {
          const concerns = CONCERNS.filter((concern) => concernPhotos[concern.spec] && specialties.some((specialty) => specialty.slug === concern.spec));
          if (!concerns.length) return null;
          return (
            <section aria-labelledby="home-concerns" className="border-y border-slate-200 bg-surface py-14 md:py-16">
              <div className={container}>
                <SectionHeader
                  id="home-concerns"
                  title="What's bothering you?"
                  text="Pick a concern and we'll show the doctors who treat it."
                  link={{ href: "/consult", label: "All consultations" }}
                />
                <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
                  {concerns.map((concern) => (
                    <li key={concern.title}>
                      <Link href={`/doctors?specialization=${concern.spec}`} className="group block overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200 hover:ring-brand-blue">
                        <div className="relative aspect-[4/3] overflow-hidden">
                          <Image src={concernPhotos[concern.spec]} alt="" fill sizes="(max-width: 767px) 50vw, 400px" className="object-cover transition duration-500 group-hover:scale-105" />
                        </div>
                        <div className="flex items-center justify-between gap-2 px-4 py-3">
                          <span className="text-sm leading-snug font-semibold text-brand-navy sm:text-base">{concern.title}</span>
                          <Icon name="chevronRight" className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-brand-blue" />
                        </div>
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
      <section aria-labelledby="home-doctors" className={`${container} py-14 md:py-16`}>
        <SectionHeader id="home-doctors" title="Doctors at UHC" text="Each doctor's medical registration is checked before their profile goes live." link={{ href: "/doctors", label: "See all doctors" }} />
        <Suspense fallback={<p role="status">Loading doctors…</p>}><FeaturedDoctors /></Suspense>
      </section>

      {/* Booking steps + specialities */}
      <section aria-labelledby="home-specialities" className="bg-brand-navy py-14 text-white md:py-16">
        <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16`}>
          <div>
            <h2 className="text-[1.75rem] leading-tight font-bold md:text-[2.125rem]">Booking takes a few minutes</h2>
            <ol className="mt-6 space-y-5">
              {[
                ["Choose a doctor", "Search by concern or speciality and compare fees."],
                ["Pick a time", "Open slots are shown for video calls and clinic visits."],
                ["Get confirmed", "The clinic confirms your request and shares the details."],
              ].map(([title, text], index) => (
                <li key={title} className="flex gap-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-brand-teal text-sm font-bold text-brand-teal">{index + 1}</span>
                  <span>
                    <span className="block font-semibold">{title}</span>
                    <span className="block text-sm text-blue-100">{text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <h2 id="home-specialities" className="text-xl font-bold">Specialities at UHC Tower</h2>
              <Link href="/doctors?mode=in_clinic" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-teal hover:underline">
                All in-clinic doctors <Icon name="arrowRight" className="h-4 w-4" />
              </Link>
            </div>
            <Suspense>
              <PublicSpecialties>{(specialties) => (
                <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {specialties.map(({ name, slug }) => (
                    <li key={slug}>
                      <Link href={`/doctors?specialization=${encodeURIComponent(slug)}&mode=in_clinic`} className="flex h-full min-h-14 items-center gap-2.5 rounded-lg bg-white/5 px-3 py-2.5 ring-1 ring-white/10 hover:bg-white/10">
                        <Icon name={specialtyIcon(slug)} className="h-5 w-5 shrink-0 text-brand-teal" />
                        <span className="min-w-0 text-sm font-semibold break-words">{name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}</PublicSpecialties>
            </Suspense>
          </div>
        </div>
      </section>

      {/* Rent a clinic */}
      <section aria-labelledby="home-rent" className={`${container} py-14 md:py-16`}>
        <div className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white md:grid-cols-2">
          <div className="relative aspect-[16/10] md:aspect-auto md:min-h-80">
            <Image src="/clinics/clinic-room-teal.webp" alt="A furnished consultation room with an examination bed and desk" fill sizes="(max-width: 767px) 100vw, 610px" className="object-cover" />
          </div>
          <div className="flex flex-col justify-center p-7 md:p-10">
            <h2 id="home-rent" className={heading}>Practising on your own? Rent a ready clinic.</h2>
            <p className="mt-3 text-slate-700">
              Furnished consultation rooms at UHC Tower with a shared reception and waiting lounges.
              {startingRent !== null && <> Monthly rent from <strong className="text-brand-navy">{fee(startingRent)}</strong>.</>}
            </p>
            <ul className="mt-5 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
              {["Shared reception", "Waiting lounges", "Wi-Fi and power backup", "Listed in the UHC directory"].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Icon name="check" className="h-4 w-4 shrink-0 text-brand-teal-dark" /> {item}
                </li>
              ))}
            </ul>
            <Link href="/clinics" className="mt-7 inline-flex min-h-12 w-fit items-center gap-2 rounded-lg bg-brand-blue px-6 font-semibold text-white hover:bg-brand-blue-dark">
              See available clinics <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Help */}
      <section aria-labelledby="home-reception" className="bg-brand-teal-dark">
        <div className={`${container} flex flex-col gap-6 py-10 text-white md:flex-row md:items-center md:justify-between`}>
          <div className="max-w-xl">
            <h2 id="home-reception" className="text-2xl font-bold md:text-[1.75rem]">Not sure which doctor to see?</h2>
            <p className="mt-2 text-teal-50">Call reception. We&apos;ll help you pick a speciality and find a time.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Suspense>
              <ReceptionPhone />
            </Suspense>
            <Link href="/contact" className="inline-flex min-h-12 items-center justify-center rounded-lg bg-white px-5 font-semibold text-brand-teal-dark hover:bg-teal-50">
              Send a message
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
