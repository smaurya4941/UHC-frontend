import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { Icon } from "@/components/ui/Icon";
import { DoctorAvatar } from "@/components/premium/Avatar";
import { Container } from "@/components/premium/Section";
import { api, API_BASE, ApiError, type Resource } from "@/lib/api";
import { ProfileBooking } from "@/features/appointments/ProfileBooking";
import type { Mode } from "@/features/appointments/types";
import { fee, modeLabel, type Doctor } from "@/features/doctors/types";


const doctorPath = (slug: string) => `${API_BASE}/doctors/${encodeURIComponent(slug)}`;
const getDoctor = cache(async (slug: string) => {
  try {
    return (await api<Resource<Doctor>>(doctorPath(slug), { cache: "no-store" })).data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
});

export async function generateMetadata({ params }: PageProps<"/doctors/[slug]">): Promise<Metadata> {
  const doctor = await getDoctor((await params).slug).catch(() => null);
  if (!doctor) return { title: "Doctor profile", robots: { index: false } };
  return {
    title: [doctor.name, ...doctor.specializations].join(" · "),
    description: `See consultation fees and availability for ${doctor.name} at Unified Health Clinics.`,
  };
}

async function Profile({ params, searchParams }: PageProps<"/doctors/[slug]">) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const d = await getDoctor(slug).catch(() => undefined);
  if (d === null) notFound();
  if (!d) return <Container className="py-10"><p role="alert">This profile is temporarily unavailable. Please try again.</p></Container>;

  return (
    <>
      {/* Hero */}
      <section className="border-b border-slate-200 bg-surface py-7 md:py-9">

        <Container className="relative">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-slate-500">
            <Link href="/" className="hover:text-brand-blue">
              Home
            </Link>
            <Icon name="chevronRight" className="h-4 w-4" />
            <Link href="/doctors" className="hover:text-brand-blue">
              Doctors
            </Link>
            <Icon name="chevronRight" className="h-4 w-4" />
            <span className="font-medium text-ink">{d.name}</span>
          </nav>
          <div className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 sm:gap-6">
            <DoctorAvatar name={d.name} photo={d.photo_url} size="lg" className="sm:h-24 sm:w-24 sm:text-2xl" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-sm bg-white px-2 py-1 text-xs font-semibold text-brand-navy">
                  <Icon name="stethoscope" className="h-3.5 w-3.5" /> {d.specializations.join(", ")}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  <Icon name="shield" className="h-3.5 w-3.5" strokeWidth={2.2} /> Verified by UHC
                </span>
              </div>
              <h1 className="mt-3 text-3xl font-bold text-brand-navy md:text-4xl">{d.name}</h1>
              <p className="mt-2 text-lg text-slate-600">{d.qualifications}</p>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Icon name="award" className="h-4 w-4 text-brand-blue" /> {d.experience_years} years experience
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Icon name="shield" className="h-4 w-4 text-brand-blue" /> Reg. no. {d.registration_number}, {d.council}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Icon name="globe" className="h-4 w-4 text-brand-blue" /> {d.languages.join(", ")}
                </span>
                {d.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <Icon name="mapPin" className="h-4 w-4 text-brand-blue" /> {d.location}
                  </span>
                )}
              </div>
            </div>
          </div>
        </Container>
      </section>

      <Container className="grid grid-cols-[minmax(0,1fr)] gap-6 py-8 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="min-w-0 space-y-5 lg:row-start-1">
          {/* Consultation options */}
          <section className="grid gap-4 sm:grid-cols-2" aria-label="Consultation options">
            {d.services.map((s) => (
              <div key={s.mode} className="rounded-lg bg-white p-6 ring-1 ring-slate-200/70">
                <span className="flex h-10 w-10 items-center justify-center rounded-md bg-surface text-brand-teal-dark">
                  <Icon name={s.mode === "online" ? "video" : "building"} />
                </span>
                <h2 className="mt-4 text-lg font-bold text-ink">{modeLabel(s.mode)} consultation</h2>
                <p className="mt-1 font-display text-3xl font-extrabold text-ink">{fee(s.fee_minor)}</p>
                <p className="text-sm text-slate-500">
                  {s.duration_minutes} minutes · {s.mode === "online" ? "Video consultation" : d.location}
                </p>
              </div>
            ))}
          </section>

          <section className="rounded-lg bg-white p-6 ring-1 ring-slate-200/70 md:p-8">
            <h2 className="text-2xl font-extrabold text-ink">About</h2>
            <p className="mt-3 leading-relaxed text-slate-600">{d.biography}</p>
          </section>
        </div>

        <aside className="row-start-1 min-w-0 scroll-mt-24 lg:sticky lg:top-24 lg:col-start-2 lg:self-start" id="availability">
          <Suspense fallback={<div role="status" aria-label="Loading booking" className="h-96 animate-pulse rounded-lg bg-slate-100" />}>
            <ProfileBooking
              slug={d.slug}
              doctorName={d.name}
              services={d.services.map((s) => ({ ...s, mode: s.mode as Mode }))}
              location={d.location}
              initialMode={typeof query.mode === "string" ? query.mode : undefined}
              initialDate={typeof query.date === "string" ? query.date : undefined}
              initialStart={typeof query.start === "string" ? query.start : undefined}
            />
          </Suspense>
        </aside>
      </Container>
    </>
  );
}

export default function DoctorProfilePage(props: PageProps<"/doctors/[slug]">) {
  return (
    <Suspense fallback={<div className="h-[70vh] animate-pulse bg-slate-50" aria-label="Loading profile" />}>
      <Profile {...props} />
    </Suspense>
  );
}
