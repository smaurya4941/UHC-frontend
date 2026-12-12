import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/brand/Logo";
import { Icon } from "@/components/ui/Icon";
import { getSiteInfo } from "@/lib/site";
import { DEMO_CONTACT } from "@/lib/demo/data";
import { PublicSpecialties } from "@/features/doctors/PublicCatalog";

export async function PublicFooter() {
  const site = await getSiteInfo();
  const address = site.address || DEMO_CONTACT.address;
  const phone = site.contact_phone || DEMO_CONTACT.contact_phone;
  const email = site.contact_email || DEMO_CONTACT.contact_email;

  const columns = [
    {
      title: "Consult",
      links: [{ href: "/consult", label: "Consult a doctor" }, { href: "/doctors", label: "Find a doctor" }],
    },
    {
      title: "Practice with us",
      links: [
        { href: "/clinics", label: "Find a clinic" },
        { href: "/clinics#facilities", label: "Building facilities" },
        { href: "/clinics#enquiry", label: "Send an enquiry" },
      ],
    },
    {
      title: "UHC",
      links: [
        { href: "/about", label: "About us" },
        { href: "/contact", label: "Contact" },
        { href: "/privacy", label: "Privacy policy" },
        { href: "/terms", label: "Terms & conditions" },
      ],
    },
  ];

  return (
    <footer className="relative mt-auto overflow-hidden bg-ink text-slate-300">
      <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-16 md:px-8 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,1fr)]">
        <div>
          <div className="inline-block rounded-2xl bg-white px-4 py-2">
            <Logo />
          </div>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-400">
            {site.tagline} Verified doctors online and in-clinic, and ready-to-use clinic spaces, all under one roof.
          </p>
          <ul className="mt-6 space-y-3 text-sm">
            <li className="flex gap-3">
              <Icon name="mapPin" className="mt-0.5 h-5 w-5 shrink-0 text-brand-teal" />
              {address}
            </li>
            <li className="flex gap-3">
              <Icon name="phone" className="h-5 w-5 shrink-0 text-brand-teal" />
              <a className="hover:text-white" href={`tel:${phone.replace(/\s/g, "")}`}>
                {phone}
              </a>
            </li>
            <li className="flex gap-3">
              <Icon name="mail" className="h-5 w-5 shrink-0 text-brand-teal" />
              <a className="hover:text-white" href={`mailto:${email}`}>
                {email}
              </a>
            </li>
          </ul>
        </div>

        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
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
      </div>

      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-xs md:flex-row md:items-center md:justify-between md:px-8">
          <p className="flex items-center gap-2">
            <Icon name="alert" className="h-4 w-4 text-accent-coral" />
            <span>
              Medical emergency? Call <strong className="text-white">112</strong> or visit the nearest emergency department. UHC booking is not an emergency service.
            </span>
          </p>
          <p className="text-slate-500">© Unified Health Clinics · Demo build</p>
        </div>
      </div>
    </footer>
  );
}
