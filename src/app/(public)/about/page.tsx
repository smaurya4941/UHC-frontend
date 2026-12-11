import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Container } from "@/components/premium/Section";

export const metadata: Metadata = {
  title: "About UHC",
  description: "Unified Health Clinics brings verified specialists and ready-to-use clinic spaces together in one building.",
};

const values: { icon: IconName; title: string; text: string }[] = [
  { icon: "shield", title: "Verified care", text: "UHC checks each doctor’s registration and qualifications before publishing their profile." },
  { icon: "video", title: "Two ways to consult", text: "See a doctor by video or in person with one patient account." },
  { icon: "rupee", title: "Fees shown upfront", text: "Compare fees, consultation modes and available times before requesting an appointment." },
  { icon: "lock", title: "Patient privacy", text: "UHC handles your appointment and health details within the patient portal." },
];

const floors = [
  { floor: "4", label: "Procedures and dental", note: "Larger clinics with power backup" },
  { floor: "3", label: "Specialist clinics", note: "Cardiology and orthopaedics" },
  { floor: "2", label: "Consultation clinics", note: "General medicine and gynaecology" },
  { floor: "1", label: "Family care", note: "Paediatrics and ENT" },
  { floor: "G", label: "Reception and lounge", note: "Check-in, payments and waiting area" },
];

export default function AboutPage() {
  return (
    <>
      <section className="border-b border-slate-200 bg-surface py-8 md:py-12">
        <Container>
          <h1 className="text-3xl font-bold text-brand-navy md:text-4xl">About Unified Health Clinics</h1>
          <p className="mt-3 max-w-2xl text-slate-700">UHC brings doctors and furnished clinic spaces together at UHC Tower in Noida. Patients can book a video consultation or visit a specialist in person.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <ButtonLink href="/doctors">Find a doctor</ButtonLink>
            <ButtonLink href="/clinics" variant="secondary">Find a clinic to rent</ButtonLink>
          </div>
        </Container>
      </section>

      <section className="py-8 md:py-10">
        <Container className="grid items-start gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
          <div>
            <h2 className="text-2xl font-bold text-brand-navy">Care at UHC Tower</h2>
            <p className="mt-2 max-w-xl text-sm text-slate-700">Compare specialists and choose a time that suits you. The shared reception handles check-in for in-person visits.</p>
            <p className="mt-3 max-w-xl text-sm text-slate-700">Clinicians can rent furnished rooms by the month, with access to waiting areas and shared building facilities.</p>
          </div>
          <div className="rounded-lg border border-slate-200">
            <h2 className="border-b border-slate-200 bg-surface px-4 py-3 text-lg font-bold text-brand-navy">UHC Tower floor directory</h2>
            <ol className="divide-y divide-slate-200">
              {floors.map(({ floor, label, note }) => (
                <li key={floor} className="flex items-center gap-3 px-4 py-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-surface text-sm font-semibold text-brand-teal-dark">{floor}</span>
                  <div>
                    <p className="font-semibold text-brand-navy">{label}</p>
                    <p className="text-sm text-slate-600">{note}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      <section className="border-y border-slate-200 bg-surface py-8 md:py-10">
        <Container>
          <h2 className="text-2xl font-bold text-brand-navy">What to expect</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => (
              <li key={value.title} className="rounded-lg border border-slate-200 bg-white p-4">
                <Icon name={value.icon} className="h-5 w-5 text-brand-teal-dark" />
                <h3 className="mt-2 font-bold text-brand-navy">{value.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{value.text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
