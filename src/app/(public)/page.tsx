import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ConsultationTrustStrip } from "@/components/premium/ConsultationTrustStrip";
import { ButtonLink } from "@/components/ui/Button";
import { BookingSteps } from "@/features/doctors/BookingSteps";
import { DoctorSearch } from "@/features/doctors/DoctorSearch";
import { FeaturedDoctors, PublicSpecialties } from "@/features/doctors/PublicCatalog";
import { SpecialityCarousel } from "@/features/doctors/SpecialityCarousel";
import { ConcernCarousel } from "@/features/home/ConcernCarousel";
import { HomeHero } from "@/features/home/HomeHero";
import { Testimonials } from "@/features/home/Testimonials";
import { blogPosts } from "@/features/home/blog";
import { Icon } from "@/components/ui/Icon";
import { CONCERNS } from "@/lib/public-catalog";

// Clinic room photograph: Pexels 7789603.

const container = "mx-auto w-full max-w-7xl px-5 md:px-8";
const heading = "text-[1.75rem] leading-tight font-bold text-brand-navy md:text-[2.125rem]";
const textLink = "inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-blue hover:underline";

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
      <ConsultationTrustStrip />

      <section aria-labelledby="home-doctors" className={`${container} py-12 md:py-16`}>
        <div className="mb-7">
          <div className="flex items-center justify-between gap-3">
            <h2 id="home-doctors" className={`${heading} max-[419px]:text-xl`}>Doctors at UHC</h2>
            <Link href="/doctors" className={`${textLink} shrink-0 whitespace-nowrap`}>See all doctors <Icon name="arrowRight" className="size-4 shrink-0" /></Link>
          </div>
          <div className="mt-2 grid items-center gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)]">
            <p className="text-slate-600">Explore specialities, consultation fees and available times.</p>
            <DoctorSearch />
          </div>
        </div>
        <Suspense fallback={<p role="status">Loading doctors…</p>}><FeaturedDoctors /></Suspense>
      </section>

      <section aria-labelledby="home-booking" className="bg-surface py-14 text-brand-navy md:py-16">
        <div className={container}>
          <BookingSteps headingId="home-booking" />
        </div>
      </section>

      <section aria-labelledby="home-services" className="bg-linear-to-b from-white via-surface to-white py-12 md:py-16">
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

      <Suspense>
        <PublicSpecialties>{(specialties) => {
          const activeSlugs = new Set(specialties.map(({ slug }) => slug));
          const concerns = CONCERNS.filter(({ spec }) => activeSlugs.has(spec));
          if (!concerns.length) return null;
          return (
            <section aria-labelledby="home-concerns" className="bg-linear-to-b from-white to-surface py-14 md:py-16">
              <div className={container}>
                <SectionHeader
                  id="home-concerns"
                  title="What's bothering you?"
                  text="Pick a concern and we'll show the doctors who treat it."
                  link={{ href: "/consult", label: "All consultations" }}
                />
                <ConcernCarousel concerns={concerns} />
              </div>
            </section>
          );
        }}</PublicSpecialties>
      </Suspense>


      <section aria-labelledby="home-specialities" className="bg-surface py-14 text-brand-navy md:py-16">
        <div className={container}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
            <h2 id="home-specialities" className="text-xl font-bold md:text-2xl">In-clinic specialities</h2>
            <Link href="/doctors?mode=in_clinic" className={textLink}>
              All in-clinic doctors <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          </div>
          <Suspense fallback={<p role="status" className="text-sm text-slate-600">Loading in-clinic specialities…</p>}>
            <SpecialityCarousel labelledBy="home-specialities" mode="in_clinic" />
          </Suspense>
        </div>
      </section>


      <section id="home-blog" aria-labelledby="home-blog-title" className="scroll-mt-24 bg-linear-to-b from-surface to-white py-12 md:py-16">
        <div className={container}>
          <SectionHeader id="home-blog-title" title="UHC blog" text="Practical guides for your next appointment or clinic tour." />
          <div className="grid gap-5 md:grid-cols-3">
            {blogPosts.map(({ slug, title, category, summary, image }) => (
              <article key={slug} className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft hover:shadow-md motion-safe:transition-shadow">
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
        <Testimonials role="patient" />
      </Suspense>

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
    </>
  );
}
