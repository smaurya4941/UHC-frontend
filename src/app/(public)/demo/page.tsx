import type { Metadata } from "next";
import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Container } from "@/components/premium/Section";

export const metadata: Metadata = { title: "Demo tour", robots: { index: false, follow: false } };

const GROUPS: { title: string; text: string; items: { href: string; label: string; icon: IconName; note: string }[] }[] = [
  {
    title: "Public website",
    text: "What every visitor sees.",
    items: [
      { href: "/", label: "Home", icon: "home", note: "Hero search, specializations, featured doctors" },
      { href: "/consult", label: "Consult a doctor", icon: "stethoscope", note: "Modes, specialities, fees, FAQ" },
      { href: "/doctors", label: "Find a doctor", icon: "search", note: "Filters, search, pagination" },
      { href: "/doctors/dr-ananya-rao", label: "Doctor profile", icon: "user", note: "Live slot picker in IST" },
      { href: "/clinics", label: "Find a clinic", icon: "building", note: "Clinic spaces + enquiry form" },
      { href: "/about", label: "About", icon: "info", note: "Mission, floors, values" },
      { href: "/contact", label: "Contact", icon: "phone", note: "Contact cards + message form" },
    ],
  },
  {
    title: "Patient journey",
    text: "Sign in, book, and manage appointments.",
    items: [
      { href: "/login", label: "Log in", icon: "lock", note: "Patient sign-in" },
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
    <section className="bg-surface py-8 md:py-11">
      <Container>
        <div className="text-center">
          <h1 className="text-3xl font-bold text-brand-navy md:text-4xl">
            UHC demo tour
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-lg text-slate-600">Every screen in this preview uses fictional data and works without a server. Pick a journey to explore.</p>
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {GROUPS.map((g) => (
            <div key={g.title} className="overflow-hidden rounded-lg border border-slate-200 bg-white">
              <div className="border-b border-slate-200 bg-white p-4">
                <h2 className="text-lg font-bold text-brand-navy">{g.title}</h2>
                <p className="text-sm text-slate-600">{g.text}</p>
              </div>
              <ul className="divide-y divide-slate-100 p-3">
                {g.items.map((it) => (
                  <li key={it.href}>
                    <Link href={it.href} className="group flex items-center gap-3 rounded-md p-3 transition hover:bg-slate-50">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-surface text-brand-teal-dark">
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
