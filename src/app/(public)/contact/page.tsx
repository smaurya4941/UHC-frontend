import type { Metadata } from "next";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Container } from "@/components/premium/Section";
import { EnquiryForm } from "@/features/demo/EnquiryForm";
import { DEMO_CONTACT } from "@/lib/demo/data";
import { getSiteInfo } from "@/lib/site";

export const metadata: Metadata = { title: "Contact us", description: "Contact Unified Health Clinics about appointments or clinic rentals." };

export default async function ContactPage() {
  const site = await getSiteInfo();
  const phone = site.contact_phone || DEMO_CONTACT.contact_phone;
  const email = site.contact_email || DEMO_CONTACT.contact_email;
  const details: { icon: IconName; title: string; value: string; href?: string }[] = [
    { icon: "phone", title: "Call reception", value: phone, href: `tel:${phone.replace(/\s/g, "")}` },
    { icon: "mail", title: "Email", value: email, href: `mailto:${email}` },
    { icon: "mapPin", title: "Address", value: site.address || DEMO_CONTACT.address },
    { icon: "clock", title: "Reception hours", value: DEMO_CONTACT.hours },
  ];

  return (
    <>
      <section className="border-b border-slate-200 bg-surface py-8 md:py-12">
        <Container>
          <h1 className="text-3xl font-bold text-brand-navy md:text-4xl">Contact Unified Health Clinics</h1>
          <p className="mt-2 text-slate-700">Ask reception about appointments, your visit, or renting a clinic.</p>
        </Container>
      </section>

      <Container className="grid items-start gap-6 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-8">
        <div className="min-w-0 space-y-4">
          <section className="rounded-lg border border-slate-200">
            <h2 className="border-b border-slate-200 bg-surface px-4 py-3 text-lg font-bold text-brand-navy">Reception details</h2>
            <dl className="divide-y divide-slate-200">
              {details.map((detail) => (
                <div key={detail.title} className="flex items-start gap-3 px-4 py-3">
                  <Icon name={detail.icon} className="mt-0.5 h-5 w-5 shrink-0 text-brand-teal-dark" />
                  <div className="min-w-0">
                    <dt className="font-semibold text-brand-navy">{detail.title}</dt>
                    <dd className="text-sm wrap-anywhere text-slate-700">
                      {detail.href ? <a href={detail.href} className="font-semibold text-brand-blue hover:underline">{detail.value}</a> : detail.value}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
          </section>

          <p className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
            <Icon name="alert" className="h-5 w-5 shrink-0 text-rose-700" />
            <span>For medical emergencies call <strong>112</strong> or visit the nearest emergency department.</span>
          </p>
        </div>
        <EnquiryForm kind="contact" title="Send us a message" submitLabel="Send message" />
      </Container>
    </>
  );
}
