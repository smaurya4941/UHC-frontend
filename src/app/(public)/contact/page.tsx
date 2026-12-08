import type { Metadata } from "next";
import { InfoPage } from "@/components/layout/InfoPage";
import { getSiteInfo } from "@/lib/site";

export const metadata: Metadata = { title: "Contact us" };

export default async function ContactPage() {
  const site = await getSiteInfo();

  return (
    <InfoPage title="Contact us" intro="We're happy to help with appointments and clinic rental enquiries.">
      <dl className="space-y-3">
        {site.address && (<div><dt className="font-semibold text-brand-navy">Address</dt><dd>{site.address}</dd></div>)}
        {site.contact_phone && (<div><dt className="font-semibold text-brand-navy">Phone</dt><dd>{site.contact_phone}</dd></div>)}
        {site.contact_email && (<div><dt className="font-semibold text-brand-navy">Email</dt><dd>{site.contact_email}</dd></div>)}
      </dl>
      <p className="rounded-lg bg-red-50 p-3 text-sm text-red-900">For medical emergencies call 112 or visit the nearest emergency department.</p>
    </InfoPage>
  );
}
