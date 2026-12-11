import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { DoctorPreviewGrid } from "@/components/premium/DoctorPreviewGrid";
import { Icon, type IconName } from "@/components/ui/Icon";
import { CONCERNS, fromFee, lowestModeFee } from "@/lib/demo/catalog";
import { CLINICS, DEMO_CONTACT, DOCTORS, SPECIALIZATIONS, fee, specializationOf } from "@/lib/demo/data";
import { getSiteInfo } from "@/lib/site";

const container = "mx-auto w-full max-w-7xl px-5 md:px-8";
const heading = "text-2xl leading-tight font-bold text-brand-navy md:text-[1.75rem]";
const secondaryLink = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-brand-blue hover:border-brand-blue hover:bg-surface";

const services: { href: string; icon: IconName; title: string; text: string }[] = [
  { href: "/doctors?mode=online", icon: "video", title: "Consult online", text: "Video appointments" },
  { href: "/doctors?mode=in_clinic", icon: "stethoscope", title: "Book a clinic visit", text: "In-person care in Noida" },
  { href: "/clinics", icon: "building", title: "Find a clinic", text: "Furnished clinic rooms" },
  { href: "/contact", icon: "phone", title: "Contact reception", text: "Help finding a doctor" },
];

const popularSpecialities = ["dermatology", "paediatrics", "gynaecology", "cardiology"];

async function ReceptionPhone() {
  const site = await getSiteInfo();
  const phone = site.contact_phone || DEMO_CONTACT.contact_phone;

  return (
    <a href={`tel:${phone.replace(/\s/g, "")}`} className={secondaryLink}>
      <Icon name="phone" className="h-4 w-4" /> {phone}
    </a>
  );
}

export default function HomePage() {
  const availableClinics = CLINICS.filter((clinic) => clinic.status === "available");
  const startingRent = Math.min(...availableClinics.map((clinic) => clinic.rent_minor));

  return (
    <>
      <section aria-labelledby="home-title" className="border-b border-slate-200 bg-surface">
        <div className={`${container} grid gap-6 py-8 sm:py-10 md:grid-cols-[1.12fr_1fr] md:items-center md:gap-8 lg:gap-14`}>
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-brand-teal-dark">
              <Icon name="mapPin" className="h-4 w-4 shrink-0" />
              UHC Tower, Sector 62, Noida
            </p>
            <h1 id="home-title" className="mt-3 max-w-xl text-[2.25rem] leading-[1.12] font-bold text-balance text-brand-navy sm:text-[2.625rem] lg:text-5xl">
              Find a doctor online or in Noida
            </h1>
            <p className="mt-3 max-w-lg text-base leading-relaxed text-slate-700">
              Book a video consultation or an in-person visit at Unified Health Clinics. Compare fees and appointment times before you book.
            </p>

            <form action="/doctors" role="search" aria-label="Find a doctor" className="mt-5 flex max-w-xl flex-wrap rounded-md border border-slate-400 bg-white focus-within:border-brand-blue">
              <label className="flex min-h-12 min-w-0 flex-[1_1_11rem] items-center gap-2.5 px-3">
                <Icon name="search" className="h-5 w-5 shrink-0 text-brand-blue" />
                <span className="sr-only">Doctor name or speciality</span>
                <input
                  name="q"
                  type="search"
                  placeholder="Name or speciality"
                  className="min-h-11 w-full min-w-0 text-sm text-brand-navy placeholder:text-slate-600 focus-visible:outline-offset-[-2px]"
                />
              </label>
              <button type="submit" aria-label="Search doctors" className="min-h-11 flex-[1_0_auto] rounded-[5px] bg-brand-blue px-4 text-sm font-semibold text-white hover:bg-brand-blue-dark sm:flex-none sm:px-5">
                Search<span className="hidden sm:inline"> doctors</span>
              </button>
            </form>

            <div className="mt-2 flex flex-wrap items-center gap-x-3 text-xs">
              <span className="w-full font-medium text-slate-600 sm:w-auto">Popular specialities</span>
              {popularSpecialities.map((slug) => (
                <Link key={slug} href={`/doctors?specialization=${slug}`} className="inline-flex min-h-9 items-center font-semibold text-brand-blue hover:underline">
                  {specializationOf(slug).name}
                </Link>
              ))}
            </div>
          </div>

          <figure className="hidden md:block">
            <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-slate-200 bg-white">
              {/* Stock photo by Ivan Babydov via Pexels (7789616). */}
              <Image
                src="/home/exam-room.jpg"
                alt="An example consultation room with an examination bed and desk"
                fill
                sizes="(max-width: 767px) 1px, (max-width: 1279px) 44vw, 550px"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-1 text-right text-xs text-slate-600">Illustrative photo</figcaption>
          </figure>
        </div>
      </section>

      <nav aria-label="UHC services" className="border-b border-slate-200">
        <ul className={`${container} grid grid-cols-2 py-3 lg:grid-cols-4 lg:py-4`}>
          {services.map((service) => (
            <li key={service.title} className="min-w-0">
              <Link href={service.href} className="group flex h-full min-h-16 items-start gap-2.5 rounded-md px-2 py-2.5 hover:bg-surface sm:items-center sm:gap-3 sm:px-3 lg:min-h-14">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-surface text-brand-teal-dark sm:h-10 sm:w-10">
                  <Icon name={service.icon} className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm leading-tight font-bold text-brand-navy group-hover:underline">{service.title}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-slate-600">{service.text}</span>
                </span>
                <Icon name="chevronRight" className="hidden h-4 w-4 shrink-0 text-slate-500 sm:block" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section aria-labelledby="home-concerns" className={`${container} py-8 md:py-10`}>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
          <div>
            <h2 id="home-concerns" className={heading}>Common health concerns</h2>
            <p className="mt-1 text-sm text-slate-600">Choose a concern to find doctors who can help.</p>
          </div>
          <Link href="/consult" className={secondaryLink}>
            Explore consultations <Icon name="arrowRight" className="h-4 w-4" />
          </Link>
        </div>

        <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {CONCERNS.map((concern) => {
            const online = fromFee(concern.spec, "online");
            const mode = online !== null ? "online" : "in_clinic";
            const price = online ?? fromFee(concern.spec, "in_clinic");

            return (
              <li key={concern.title}>
                <Link href={`/doctors?specialization=${concern.spec}&mode=${mode}`} className="group flex h-full min-h-16 items-center gap-3 rounded-md border border-slate-200 px-3 py-2.5 hover:border-brand-blue hover:bg-surface">
                  <Icon name={specializationOf(concern.spec).icon} className="h-5 w-5 shrink-0 text-brand-blue" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm leading-snug font-semibold text-brand-navy">{concern.title}</span>
                    {price !== null && <span className="block text-xs text-slate-600">{mode === "online" ? "Online" : "In-clinic"} from {fee(price)}</span>}
                  </span>
                  <Icon name="chevronRight" className="h-4 w-4 shrink-0 text-slate-500 group-hover:text-brand-blue" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="home-specialities" className="border-y border-slate-200 bg-surface py-8 md:py-10">
        <div className={container}>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
            <div>
              <h2 id="home-specialities" className={heading}>In-clinic appointments</h2>
              <p className="mt-1 text-sm text-slate-600">See a specialist at UHC Tower. Visits start at {fee(lowestModeFee("in_clinic"))}.</p>
            </div>
            <Link href="/doctors?mode=in_clinic" className={secondaryLink}>
              All in-clinic doctors <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          </div>

          <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3">
            {SPECIALIZATIONS.map((speciality) => {
              const price = fromFee(speciality.slug, "in_clinic");
              if (price === null) return null;

              return (
                <li key={speciality.slug}>
                  <Link href={`/doctors?specialization=${speciality.slug}&mode=in_clinic`} className="flex h-full flex-col gap-1.5 rounded-md border border-slate-200 bg-white p-3 hover:border-brand-blue sm:flex-row sm:items-center sm:gap-3">
                    <Icon name={speciality.icon} className="h-5 w-5 shrink-0 text-brand-blue" />
                    <span>
                      <span className="block text-sm font-semibold text-brand-navy">{speciality.name}</span>
                      <span className="block text-xs text-slate-600">From {fee(price)}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section aria-labelledby="home-doctors" className={`${container} py-8 md:py-10`}>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
          <h2 id="home-doctors" className={heading}>Meet our doctors</h2>
          <Link href="/doctors" className={secondaryLink}>
            View all doctors <Icon name="arrowRight" className="h-4 w-4" />
          </Link>
        </div>
        <DoctorPreviewGrid doctors={DOCTORS.slice(0, 4)} />
      </section>

      <div className="border-t border-slate-200 bg-surface">
        <div className={`${container} grid gap-4 py-8 md:grid-cols-2 md:py-10`}>
          <section aria-labelledby="home-rent" className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
            <Icon name="building" className="mb-3 h-6 w-6 text-brand-teal-dark" />
            <h2 id="home-rent" className="text-xl leading-tight font-bold text-brand-navy">Find a clinic for your practice</h2>
            <p className="mt-2 text-sm text-slate-700">
              Furnished consultation rooms at UHC Tower with shared reception and waiting lounges.
              {availableClinics.length > 0 && <> Monthly rent starts at <strong>{fee(startingRent)}</strong>.</>}
            </p>
            <Link href="/clinics" className={`${secondaryLink} mt-4`}>
              Find a clinic to rent <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          </section>

          <section aria-labelledby="home-reception" className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
            <Icon name="phone" className="mb-3 h-6 w-6 text-brand-teal-dark" />
            <h2 id="home-reception" className="text-xl leading-tight font-bold text-brand-navy">Need help choosing a doctor?</h2>
            <p className="mt-2 text-sm text-slate-700">
              Reception can help you choose a speciality or find an appointment time.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/contact" className={secondaryLink}>Contact reception</Link>
              <Suspense>
                <ReceptionPhone />
              </Suspense>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
