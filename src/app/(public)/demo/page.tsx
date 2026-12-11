import type { Metadata } from "next";
import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Container, Eyebrow } from "@/components/premium/Section";

export const metadata: Metadata = { title: "Demo tour", robots: { index: false, follow: false } };

const GROUPS: { title: string; text: string; tone: string; items: { href: string; label: string; icon: IconName; note: string }[] }[] = [
  {
    title: "Public website",
    text: "What every visitor sees.",
    tone: "from-sky-400 to-blue-600",
    items: [
      { href: "/", label: "Home", icon: "home", note: "Hero search, specializations, featured doctors" },
      { href: "/consult", label: "Consult a doctor", icon: "stethoscope", note: "Modes, specialities, fees, FAQ" },
      { href: "/doctors", label: "Find a doctor", icon: "search", note: "Filters, search, pagination" },
      { href: "/doctors/dr-ananya-rao", label: "Doctor profile", icon: "user", note: "Live slot picker in IST" },
      { href: "/clinics", label: "Rent a clinic", icon: "building", note: "Clinic spaces + enquiry form" },
      { href: "/about", label: "About", icon: "info", note: "Mission, floors, values" },
      { href: "/contact", label: "Contact", icon: "phone", note: "Contact cards + message form" },
    ],
  },
  {
    title: "Patient journey",
    text: "Sign in, book, and manage appointments.",
    tone: "from-orange-300 to-rose-500",
    items: [
      { href: "/login", label: "Log in", icon: "lock", note: "Split-screen sign-in" },
      { href: "/register", label: "Register", icon: "user", note: "Patient registration" },
      { href: "/doctors/dr-ananya-rao#book", label: "Book a consultation", icon: "calendar", note: "Mode → date → time → review → requested" },
      { href: "/demo/patient", label: "Patient dashboard", icon: "activity", note: "Next appointment, attention items" },
      { href: "/demo/patient/appointments", label: "My appointments", icon: "list", note: "Upcoming / past / cancelled" },
      { href: "/demo/patient/appointments/UHC-24-1042", label: "Appointment detail", icon: "file", note: "Join rules, cancel dialog, timeline" },
    ],
  },
  {
    title: "Doctor portal",
    text: "A doctor's working day.",
    tone: "from-violet-400 to-indigo-600",
    items: [
      { href: "/demo/doctor", label: "Today", icon: "activity", note: "Queue, requests, week view" },
      { href: "/demo/doctor/appointments", label: "Appointments", icon: "calendar", note: "Confirm or decline requests" },
      { href: "/demo/doctor/availability", label: "Availability", icon: "clock", note: "Weekly hours + leave" },
      { href: "/demo/doctor/profile", label: "Profile", icon: "user", note: "Bio, services, fees, status" },
    ],
  },
];

export default function DemoTourPage() {
  return (
    <section className="bg-mesh py-16 md:py-24">
      <Container>
        <div className="text-center">
          <Eyebrow>Client demo</Eyebrow>
          <h1 className="mt-5 text-5xl font-extrabold text-ink">
            UHC <span className="text-gradient">demo tour</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-lg text-slate-600">Every screen in this preview uses fictional data and works without a server. Pick a journey to explore.</p>
        </div>
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {GROUPS.map((g, gi) => (
            <div key={g.title} className="overflow-hidden rounded-[2rem] bg-white shadow-lift ring-1 ring-slate-200/70">
              <div className={`bg-gradient-to-br p-6 text-white ${g.tone}`}>
                <span className="font-display text-5xl font-extrabold text-white/40">0{gi + 1}</span>
                <h2 className="mt-1 text-2xl font-extrabold">{g.title}</h2>
                <p className="text-white/80">{g.text}</p>
              </div>
              <ul className="divide-y divide-slate-100 p-3">
                {g.items.map((it) => (
                  <li key={it.href}>
                    <Link href={it.href} className="group flex items-center gap-3 rounded-2xl p-3 transition hover:bg-slate-50">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-brand-blue transition group-hover:bg-brand-blue group-hover:text-white">
                        <Icon name={it.icon} className="h-5 w-5" />
                      </span>
                      <span className="flex-1">
                        <strong className="block text-ink">{it.label}</strong>
                        <span className="text-xs text-slate-500">{it.note}</span>
                      </span>
                      <Icon name="arrowRight" className="h-4 w-4 text-slate-300 transition group-hover:translate-x-1 group-hover:text-brand-blue" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
