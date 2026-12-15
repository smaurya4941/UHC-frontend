import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { FaqSection } from "@/components/premium/Blocks";
import { ButtonLink } from "@/components/ui/Button";
import { FeaturedDoctors, PublicSpecialties, specialtyIcon } from "@/features/doctors/PublicCatalog";
import { HomeHero } from "@/features/home/HomeHero";
import { Testimonials } from "@/features/home/Testimonials";
import { blogPosts } from "@/features/home/blog";
import { homeFaqs } from "@/features/home/faqs";
import { Icon } from "@/components/ui/Icon";
import { CONCERNS } from "@/lib/public-catalog";
import { getSiteInfo } from "@/lib/site";

/*
 * Stock photos (Pexels licence, free for commercial use). Replace with the client's own photos when available.
 * public/home/concerns: general-medicine 5207339, dermatology 7581573, paediatrics 39192341,
 *   cardiology 7659573, orthopaedics 7298429, ent 5206946, gynaecology 7089387, psychiatry 5699473, ophthalmology 6749697.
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
  ophthalmology: "/home/concerns/ophthalmology.webp",
  gynaecology: "/home/concerns/gynaecology.webp",
  psychiatry: "/home/concerns/psychiatry.webp",
};



async function ReceptionPhone() {
  const { contact_phone: phone } = await getSiteInfo();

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
  return (
    <>
      <HomeHero />

      <section aria-labelledby="home-doctors" className={`${container} py-12 md:py-16`}>
        <div className="mb-7 grid items-end gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)]">
          <div>
            <h2 id="home-doctors" className={heading}>Doctors at UHC</h2>
            <p className="mt-2 text-slate-600">Explore specialities, consultation fees and available times.</p>
          </div>
          <form action="/doctors" role="search" aria-label="Find a doctor" className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-300 p-1.5 focus-within:border-brand-blue">
            <label className="flex min-w-0 flex-1 items-center gap-2 px-2">
              <Icon name="search" className="h-5 w-5 shrink-0 text-brand-blue" />
              <span className="sr-only">Doctor name or speciality</span>
              <input name="q" type="search" placeholder="Doctor or speciality" className="min-h-11 w-full min-w-0 text-base text-brand-navy placeholder:text-slate-500 focus-visible:outline-none" />
            </label>
            <button type="submit" className="min-h-11 rounded-lg bg-brand-blue px-4 text-sm font-semibold text-white hover:bg-brand-blue-dark">Search</button>
          </form>
        </div>
        <Suspense fallback={<p role="status">Loading doctors…</p>}><FeaturedDoctors /></Suspense>
        <div className="mt-4 flex justify-end">
          <Link href="/doctors" className={textLink}>See all doctors <Icon name="arrowRight" className="h-4 w-4" /></Link>
        </div>
      </section>

      <section aria-labelledby="home-services" className="border-y border-slate-200 bg-surface py-12 md:py-16">
        <div className={`${container} grid items-center gap-8 md:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] md:gap-12 lg:gap-16`}>
          <div className="max-w-md">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-white text-brand-teal-dark ring-1 ring-slate-200">
              <Icon name="video" className="h-6 w-6" />
            </span>
            <h2 id="home-services" className="mt-5 text-3xl leading-tight font-bold text-balance text-brand-navy lg:text-[2.75rem]">See a doctor online</h2>
            <p className="mt-3 text-base leading-relaxed text-slate-700 sm:text-lg">
              Meet a UHC specialist by video from your phone or laptop. Compare fees and available times before requesting an appointment.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
              <ButtonLink href="/doctors?mode=online" size="lg">
                Find online doctors <Icon name="arrowRight" className="h-4 w-4" />
              </ButtonLink>
              <Link href="/doctors?mode=in_clinic" className={textLink}>Find in-clinic doctors</Link>
            </div>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl shadow-soft">
            <Image src="/home/mode-online.webp" alt="" fill sizes="(max-width: 767px) 100vw, (max-width: 1279px) 55vw, 660px" className="object-cover" />
          </div>
        </div>
      </section>

      <section aria-labelledby="home-rent" className={`${container} grid items-center gap-8 py-12 md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] md:gap-12 md:py-16 lg:gap-16`}>
        <div className="max-w-md md:col-start-2 md:row-start-1">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-surface text-brand-teal-dark ring-1 ring-slate-200">
            <Icon name="building" className="h-6 w-6" />
          </span>
          <h2 id="home-rent" className="mt-5 text-3xl leading-tight font-bold text-balance text-brand-navy lg:text-[2.75rem]">Work with us</h2>
          <p className="mt-3 text-base leading-relaxed text-slate-700 sm:text-lg">
            Rent a professionally managed clinic space for your practice at DLF Alameda Central in Gurugram.
          </p>
          <ul className="mt-5 space-y-2 text-sm font-medium text-slate-700">
            {["Ready-to-use clinic spaces", "Appointment coordination", "Administrative support"].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <Icon name="check" className="h-4 w-4 shrink-0 text-brand-teal-dark" /> {item}
              </li>
            ))}
          </ul>
          <ButtonLink href="/clinics" size="lg" className="mt-6">
            Explore clinic spaces <Icon name="arrowRight" className="h-4 w-4" />
          </ButtonLink>
        </div>
        <div className="relative aspect-[16/10] overflow-hidden rounded-2xl shadow-soft md:col-start-1 md:row-start-1">
          <Image src="/clinics/clinic-room-teal.webp" alt="A furnished consultation room with an examination bed and desk" fill sizes="(max-width: 767px) 100vw, (max-width: 1279px) 55vw, 660px" className="object-cover" />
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
                <ul className="-mx-5 flex snap-x gap-5 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-6 md:gap-4 md:overflow-visible md:px-0 lg:grid-cols-7">
                  {concerns.map((concern) => (
                    <li key={concern.title} className="w-28 shrink-0 snap-start md:w-auto">
                      <Link href={`/doctors?specialization=${concern.spec}`} className="group flex flex-col items-center gap-3 text-center">
                        <div className="relative aspect-square w-full max-w-32 overflow-hidden rounded-full shadow-sm ring-2 ring-white transition group-hover:ring-4 group-hover:ring-brand-blue/40">
                          <Image src={concernPhotos[concern.spec]} alt="" fill sizes="128px" className="object-cover transition duration-500 group-hover:scale-110" />
                        </div>
                        <span className="text-sm leading-snug font-semibold text-brand-navy group-hover:text-brand-blue">{concern.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          );
        }}</PublicSpecialties>
      </Suspense>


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
              <h2 id="home-specialities" className="text-xl font-bold">In-clinic specialities</h2>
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


      <section id="home-blog" aria-labelledby="home-blog-title" className="scroll-mt-24 border-y border-slate-200 bg-surface py-12 md:py-16">
        <div className={container}>
          <SectionHeader id="home-blog-title" title="UHC blog" text="Practical guides for your next appointment or clinic tour." />
          <div className="grid gap-5 md:grid-cols-3">
            {blogPosts.map(({ slug, title, category, summary, image }) => (
              <article key={slug} className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft transition-colors hover:border-brand-blue">
                <Link href={`/blog/${slug}`} className="flex flex-1 flex-col focus-visible:outline-offset-[-4px]">
                  <div className="relative aspect-[16/10] overflow-hidden bg-surface">
                    <Image src={image} alt="" fill sizes="(max-width: 767px) 100vw, (max-width: 1279px) 33vw, 400px" className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.04]" />
                  </div>
                  <div className="flex flex-1 flex-col p-5 lg:p-6">
                    <p className="text-sm font-semibold text-brand-teal-dark">{category}</p>
                    <h3 className="mt-2 text-xl leading-snug font-bold text-brand-navy">{title}</h3>
                    <p className="mt-2 pb-4 text-sm text-slate-600">{summary}</p>
                    <span className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-brand-blue group-hover:underline">
                      Read guide <Icon name="arrowRight" className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Suspense fallback={null}>
        <Testimonials />
      </Suspense>

      <FaqSection
        items={homeFaqs}
        action={<ButtonLink href="/faqs" variant="secondary">View all FAQs <Icon name="arrowRight" className="h-4 w-4" /></ButtonLink>}
      />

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
              Contact UHC
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
