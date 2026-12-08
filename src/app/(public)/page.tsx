import { ButtonLink } from "@/components/ui/Button";

const SPECIALTIES = [
  "General Medicine",
  "Paediatrics",
  "Gynaecology",
  "Dermatology",
  "Orthopaedics",
  "Cardiology",
  "ENT",
  "Dentistry",
];

const WHY = [
  { title: "Verified doctors", text: "Every doctor's qualifications and medical registration are checked by UHC before their profile goes live." },
  { title: "Online or in person", text: "Consult from home through a private video link, or visit the doctor's clinic in the UHC building." },
  { title: "Many specialists, one place", text: "Multiple specialties under one roof, with shared reception and facilities." },
];

export default function HomePage() {
  return (
    <>
      <section className="bg-gradient-to-b from-blue-50 to-white">
        <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
          <p className="text-sm font-semibold tracking-wide text-brand-teal-dark uppercase">Unified Health Clinics</p>
          <h1 className="mt-2 max-w-2xl text-3xl font-extrabold text-brand-navy md:text-5xl">Complete Care. Connected.</h1>
          <p className="mt-4 max-w-xl text-lg text-slate-700">
            Find verified doctors and book online or in-clinic consultations, or start your own practice in a ready-to-use clinic.
          </p>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <article className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-brand-navy">Consult a Doctor</h2>
              <p className="mt-2 text-slate-600">Browse specialists, check their availability, and request an online or in-clinic appointment.</p>
              <ButtonLink href="/doctors" size="lg" className="mt-5">
                Find doctors
              </ButtonLink>
            </article>
            <article className="rounded-2xl border border-teal-100 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-brand-navy">Rent a Clinic</h2>
              <p className="mt-2 text-slate-600">Furnished clinic spaces with reception, power backup and shared facilities. Enquire and visit.</p>
              <ButtonLink href="/clinics" size="lg" variant="teal" className="mt-5">
                Explore clinic spaces
              </ButtonLink>
            </article>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-bold text-brand-navy">Our specialties</h2>
        <ul className="mt-5 flex flex-wrap gap-3">
          {SPECIALTIES.map((s) => (
            <li key={s} className="rounded-full border border-slate-200 bg-surface px-4 py-2 text-sm font-medium text-brand-navy">
              {s}
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-surface">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12 md:grid-cols-3">
          {WHY.map((w) => (
            <div key={w.title}>
              <h3 className="text-lg font-semibold text-brand-navy">{w.title}</h3>
              <p className="mt-2 text-slate-600">{w.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
