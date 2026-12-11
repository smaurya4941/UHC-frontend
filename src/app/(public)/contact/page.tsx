import type { Metadata } from "next";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Container, Eyebrow } from "@/components/premium/Section";
import { EnquiryForm } from "@/features/demo/EnquiryForm";
import { DEMO_CONTACT } from "@/lib/demo/data";
import { getSiteInfo } from "@/lib/site";

export const metadata: Metadata = { title: "Contact us", description: "Contact Unified Health Clinics about appointments or clinic rentals." };

export default async function ContactPage() {
  const site = await getSiteInfo();
  const cards: { icon: IconName; title: string; value: string; href?: string; tone: string }[] = [
    { icon: "phone", title: "Call reception", value: site.contact_phone || DEMO_CONTACT.contact_phone, href: `tel:${(site.contact_phone || DEMO_CONTACT.contact_phone).replace(/\s/g, "")}`, tone: "from-sky-400 to-blue-600" },
    { icon: "mail", title: "Email us", value: site.contact_email || DEMO_CONTACT.contact_email, href: `mailto:${site.contact_email || DEMO_CONTACT.contact_email}`, tone: "from-violet-400 to-indigo-600" },
    { icon: "mapPin", title: "Visit us", value: site.address || DEMO_CONTACT.address, tone: "from-emerald-300 to-teal-600" },
    { icon: "clock", title: "Reception hours", value: DEMO_CONTACT.hours, tone: "from-amber-300 to-orange-500" },
  ];

  return (
    <>
      <section className="bg-mesh pt-16 pb-28">
        <Container className="text-center">
          <Eyebrow>Contact</Eyebrow>
          <h1 className="mx-auto mt-6 max-w-3xl text-5xl font-extrabold text-ink">
            We&apos;re here to <span className="text-gradient">help</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-slate-600">Questions about appointments or renting a clinic? Reach our reception team.</p>
        </Container>
      </section>

      <Container className="-mt-16 pb-24">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => {
            const body = (
              <>
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white ${c.tone}`}>
                  <Icon name={c.icon} />
                </span>
                <h2 className="mt-4 font-bold text-ink">{c.title}</h2>
                <p className="mt-1 text-sm text-slate-600">{c.value}</p>
              </>
            );
            return c.href ? (
              <a key={c.title} href={c.href} className="rounded-3xl bg-white p-6 shadow-lift ring-1 ring-slate-200/70 transition hover:-translate-y-1">
                {body}
              </a>
            ) : (
              <div key={c.title} className="rounded-3xl bg-white p-6 shadow-lift ring-1 ring-slate-200/70">
                {body}
              </div>
            );
          })}
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="relative min-h-80 overflow-hidden rounded-[2rem] bg-gradient-to-br from-sky-100 via-violet-100 to-teal-100" aria-label="Map placeholder">
            <svg viewBox="0 0 400 320" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <g stroke="white" strokeWidth="14" fill="none" strokeLinecap="round">
                <path d="M-20 90 Q120 70 220 140 T420 160" />
                <path d="M80 -20 L140 340" />
                <path d="M260 -20 Q240 160 300 340" />
              </g>
              <g stroke="white" strokeOpacity="0.6" strokeWidth="5" fill="none">
                <path d="M-20 240 L420 210" />
                <path d="M20 -20 L60 340" />
              </g>
            </svg>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full">
              <span className="flex h-14 w-14 items-center justify-center rounded-full rounded-br-none bg-brand-gradient text-white shadow-glow [transform:rotate(45deg)]">
                <Icon name="building" className="h-6 w-6 -rotate-45" />
              </span>
            </div>
            <div className="glass absolute right-5 bottom-5 left-5 rounded-2xl p-4 shadow-soft">
              <p className="font-bold text-ink">UHC Tower</p>
              <p className="text-sm text-slate-600">{site.address || DEMO_CONTACT.address}</p>
            </div>
          </div>
          <EnquiryForm kind="contact" title="Send us a message" submitLabel="Send message" />
        </div>

        <p className="mt-10 flex items-center justify-center gap-2 rounded-2xl bg-rose-50 p-4 text-sm text-rose-900 ring-1 ring-rose-100">
          <Icon name="alert" className="h-5 w-5 text-rose-500" />
          <span>
            For medical emergencies call <strong>112</strong> or visit the nearest emergency department.
          </span>
        </p>
      </Container>
    </>
  );
}
