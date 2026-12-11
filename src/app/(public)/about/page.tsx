import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Container, Eyebrow, SectionHeading } from "@/components/premium/Section";
import { DOCTORS, TONES, specializationOf } from "@/lib/demo/data";

export const metadata: Metadata = {
  title: "About UHC",
  description: "Unified Health Clinics brings verified specialists and ready-to-use clinic spaces together in one building.",
};

const VALUES: { icon: IconName; title: string; text: string; tone: keyof typeof TONES }[] = [
  { icon: "shield", title: "Verified care", text: "Every doctor's registration and qualifications are checked before their profile is published.", tone: "teal" },
  { icon: "zap", title: "Connected", text: "Online and in-clinic consultations, shared reception and one patient account across specialists.", tone: "violet" },
  { icon: "eye", title: "Transparent", text: "Fees, consultation modes and policies are shown upfront, before you send a request.", tone: "blue" },
  { icon: "heart", title: "Human", text: "Clear explanations, respectful consultations and privacy for every patient.", tone: "coral" },
];

const FLOORS = [
  { floor: 4, label: "Procedures & dental", note: "Large clinics with power backup" },
  { floor: 3, label: "Specialist clinics", note: "Cardiology · Orthopaedics" },
  { floor: 2, label: "Consultation clinics", note: "General Medicine · Gynaecology" },
  { floor: 1, label: "Family care", note: "Paediatrics · ENT" },
  { floor: 0, label: "Reception & lounge", note: "Check-in, payments, pharmacy partner (demo)" },
];

export default function AboutPage() {
  const specs = [...new Set(DOCTORS.map((d) => d.specialization))].map(specializationOf);
  return (
    <>
      <section className="relative overflow-hidden bg-mesh py-20 md:py-28">
        <Container className="text-center">
          <Eyebrow>About UHC</Eyebrow>
          <h1 className="mx-auto mt-6 max-w-4xl text-5xl leading-[1.05] font-extrabold text-ink md:text-6xl">
            Many specialists. <span className="text-gradient">One connected home</span> for care.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
            Unified Health Clinics brings verified doctors together in one building. Patients consult online or in person; doctors practise from ready-to-use clinics with shared facilities.
          </p>
          <div className="mx-auto mt-10 flex max-w-3xl flex-wrap justify-center gap-2">
            {specs.map((s) => (
              <span key={s.slug} className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold ${TONES[s.tone].soft}`}>
                <Icon name={s.icon} className="h-4 w-4" /> {s.name}
              </span>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-20">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <Eyebrow>Our mission</Eyebrow>
            <h2 className="mt-4 text-4xl font-extrabold text-ink">Complete care, connected.</h2>
            <p className="mt-4 text-lg text-slate-600">
              Finding the right doctor shouldn&apos;t mean calling five clinics. At UHC you compare verified specialists, see fees and free times upfront, and choose to consult from home or visit in person.
            </p>
            <p className="mt-4 text-lg text-slate-600">
              For doctors, we remove the hassle of setting up a clinic: furnished rooms, a shared reception team and building facilities let them focus on patients.
            </p>
            <p className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">Demo copy. Final content will be provided by UHC management.</p>
          </div>
          <div className="relative rounded-[2.5rem] bg-ink p-6 text-white shadow-lift md:p-8">
            <p className="text-sm font-semibold text-slate-400">UHC Tower · floor directory</p>
            <ol className="mt-4 space-y-2">
              {FLOORS.map((f, i) => (
                <li key={f.floor} className="flex items-center gap-4 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                  <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br font-display text-lg font-extrabold ${Object.values(TONES)[i].grad}`}>
                    {f.floor === 0 ? "G" : f.floor}
                  </span>
                  <span>
                    <strong className="block">{f.label}</strong>
                    <span className="text-sm text-slate-400">{f.note}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      <section className="bg-gradient-to-b from-slate-50 to-white py-20">
        <Container>
          <SectionHeading align="center" eyebrow="What we stand for" title="Our values" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v) => (
              <div key={v.title} className="rounded-3xl bg-white p-7 shadow-soft ring-1 ring-slate-200/70 transition hover:-translate-y-1 hover:shadow-lift">
                <span className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-white ${TONES[v.tone].grad}`}>
                  <Icon name={v.icon} className="h-7 w-7" />
                </span>
                <h3 className="mt-5 text-xl font-bold text-ink">{v.title}</h3>
                <p className="mt-2 text-slate-600">{v.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-vibrant-gradient p-10 text-center text-white md:p-16">
            <div className="absolute inset-0 bg-dots opacity-20" />
            <h2 className="relative text-4xl font-extrabold">Ready when you are</h2>
            <p className="relative mx-auto mt-3 max-w-xl text-lg text-blue-50">Book a consultation with a verified specialist, or explore a clinic for your own practice.</p>
            <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink href="/doctors" variant="white" size="lg">
                Find a doctor
              </ButtonLink>
              <ButtonLink href="/clinics" variant="ghost" size="lg" className="text-white ring-1 ring-white/40 hover:bg-white/10">
                Find a clinic
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
