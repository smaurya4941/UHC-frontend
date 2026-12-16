import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/brand/Logo";
import { Icon } from "@/components/ui/Icon";
import { getSiteInfo } from "@/lib/site";
import { PublicSpecialties } from "@/features/doctors/PublicCatalog";

const socialProfiles = [
  { name: "Instagram", icon: "instagram", url: process.env.UHC_INSTAGRAM_URL },
  { name: "Facebook", icon: "facebook", url: process.env.UHC_FACEBOOK_URL },
  { name: "LinkedIn", icon: "linkedin", url: process.env.UHC_LINKEDIN_URL },
] as const;

function socialHref(value: string | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

const contactIcon = "grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-brand-teal";
const socialIcon = "grid size-11 place-items-center rounded-full";

export async function PublicFooter() {
  const { address, contact_phone: phone, contact_email: email, tagline } = await getSiteInfo();

  const columns = [
    {
      title: "Consult",
      links: [{ href: "/consult", label: "Consult a doctor" }, { href: "/doctors", label: "Find a doctor" }],
    },
    {
      title: "Practice with us",
      links: [
        { href: "/clinics", label: "Work with us" },
        { href: "/clinics#facilities", label: "Practice support" },
        { href: "/clinics#enquiry", label: "Send an enquiry" },
      ],
    },
    {
      title: "UHC",
      links: [
        { href: "/about", label: "About us" },
        { href: "/faqs", label: "FAQs" },
        { href: "/privacy", label: "Privacy policy" },
        { href: "/terms", label: "Terms & conditions" },
      ],
    },
  ];

  return (
    <footer className="relative mt-auto overflow-hidden bg-ink text-slate-300">
      <div className="relative mx-auto grid max-w-7xl grid-cols-2 items-start gap-x-6 gap-y-9 px-5 py-12 sm:grid-cols-3 md:px-8 md:py-14 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.8fr)_minmax(0,0.95fr)_minmax(0,0.75fr)_minmax(0,1.45fr)]">
        <div className="col-span-full min-w-0 lg:col-span-1">
          <div className="inline-flex max-w-full rounded-2xl bg-white px-4 py-2.5">
            <Logo size="footer" />
          </div>
          <p className="mt-4 font-semibold leading-snug text-white">{tagline}</p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-300">
            Consult a doctor or find a professionally managed clinic space in Gurugram.
          </p>
        </div>

        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title} className="min-w-0">
            <h2 className="text-sm font-bold tracking-wider text-white uppercase">{col.title}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link className="transition-colors hover:text-white" href={l.href}>
                    {l.label}
                  </Link>
                </li>
              ))}
              {col.title === "Consult" && (
                <Suspense>
                  <PublicSpecialties>{(specialties) => specialties.slice(0, 4).map(({ slug, name }) => (
                    <li key={slug}>
                      <Link className="transition-colors hover:text-white" href={`/doctors?specialization=${encodeURIComponent(slug)}`}>{name}</Link>
                    </li>
                  ))}</PublicSpecialties>
                </Suspense>
              )}
            </ul>
          </nav>
        ))}

        <section aria-labelledby="footer-contact-title" className="col-span-full min-w-0 lg:col-span-1">
          <h2 id="footer-contact-title" className="text-sm font-bold tracking-wider text-white uppercase">
            <Link href="/contact" className="hover:underline">Contact us</Link>
          </h2>
          <address className="mt-3 not-italic">
            <ul className="space-y-2 text-sm leading-snug">
              <li className="flex items-center gap-3">
                <span className={contactIcon}><Icon name="mapPin" className="size-5" /></span>
                <span>{address}</span>
              </li>
              <li>
                <a aria-label={`Call UHC at ${phone}`} className="flex min-h-11 items-center gap-3 hover:text-white hover:underline" href={`tel:${phone.replace(/\s/g, "")}`}>
                  <span className={contactIcon}><Icon name="phone" className="size-5" /></span>
                  {phone}
                </a>
              </li>
              <li>
                <a className="flex min-h-11 items-center gap-3 hover:text-white hover:underline" href={`mailto:${email}`}>
                  <span className={contactIcon}><Icon name="mail" className="size-5" /></span>
                  <span className="min-w-0 wrap-anywhere">{email}</span>
                </a>
              </li>
            </ul>
          </address>
          <ul aria-label="UHC social media" role="list" className="mt-4 flex flex-wrap gap-2">
            {socialProfiles.map(({ name, icon, url }) => {
              const href = socialHref(url);
              return (
                <li key={name}>
                  {href ? (
                    <a href={href} aria-label={`UHC on ${name}`} className={`${socialIcon} bg-white/10 text-white hover:bg-white hover:text-brand-navy`}>
                      <Icon name={icon} className="size-5" />
                    </a>
                  ) : (
                    <span className={`${socialIcon} bg-white/5 text-slate-400`}>
                      <Icon name={icon} className="size-5" />
                      <span className="sr-only">{name} link pending</span>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-xs md:flex-row md:items-center md:justify-between md:px-8">
          <p className="flex items-center gap-2">
            <Icon name="alert" className="size-4 shrink-0 text-accent-coral" />
            <span>
              Medical emergency? Call <strong className="text-white">112</strong> or visit the nearest emergency department. UHC booking is not an emergency service.
            </span>
          </p>
          <p className="shrink-0 text-slate-400">© Unified Health Clinics</p>
        </div>
      </div>
    </footer>
  );
}
