import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { getSiteInfo } from "@/lib/site";

export async function PublicFooter() {
  const site = await getSiteInfo();

  return (
    <footer className="mt-auto bg-brand-navy text-blue-100">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <Logo inverted />
          <p className="mt-3 text-sm">{site.tagline}</p>
        </div>

        <div className="text-sm">
          <h2 className="mb-2 font-semibold text-white">Contact</h2>
          {site.address && <p>{site.address}</p>}
          {site.contact_phone && (
            <p className="mt-1">
              Phone: <a className="underline" href={`tel:${site.contact_phone.replace(/\s/g, "")}`}>{site.contact_phone}</a>
            </p>
          )}
          {site.contact_email && (
            <p className="mt-1">
              Email: <a className="underline" href={`mailto:${site.contact_email}`}>{site.contact_email}</a>
            </p>
          )}
        </div>

        <nav aria-label="Footer" className="text-sm">
          <h2 className="mb-2 font-semibold text-white">Links</h2>
          <ul className="space-y-1">
            <li><Link className="hover:text-white" href="/doctors">Find a doctor</Link></li>
            <li><Link className="hover:text-white" href="/clinics">Rent a clinic</Link></li>
            <li><Link className="hover:text-white" href="/privacy">Privacy policy</Link></li>
            <li><Link className="hover:text-white" href="/terms">Terms &amp; conditions</Link></li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs">
          For medical emergencies call <strong className="text-white">112</strong> or visit the nearest emergency department.
          UHC appointment booking is not an emergency service.
        </p>
      </div>
    </footer>
  );
}
