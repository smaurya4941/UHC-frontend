import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { Icon } from "@/components/ui/Icon";
import { DoctorAvatar } from "@/components/premium/Avatar";
import { Container } from "@/components/premium/Section";
import { Button } from "@/components/ui/Button";
import { api, API_BASE, ApiError, type Resource } from "@/lib/api";
import { fee, modeLabel, type Doctor } from "@/features/doctors/types";

const dateFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
});
const timeFormat = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true,
});
const controlClass = "mt-1 block min-h-11 w-full rounded-md border border-slate-500 bg-white px-3 text-sm text-brand-navy";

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

function selectedDate(input: string | string[] | undefined, today: string) {
  if (typeof input !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(input) || input < today) return today;
  const parsed = new Date(`${input}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === input ? input : today;
}

async function Availability({ doctor, query }: { doctor: Doctor; query: Awaited<PageProps<"/doctors/[slug]">["searchParams"]> }) {
  const service = doctor.services.find((option) => option.mode === query.mode) ?? doctor.services[0];
  const today = dateFormat.format(new Date());
  const date = selectedDate(query.date, today);
  const params = new URLSearchParams({ date, mode: service.mode });
  const result = await api<Resource<{ start: string; end: string }[]>>(
    `${doctorPath(doctor.slug)}/slots?${params}`, { cache: "no-store" },
  ).catch(() => null);

  return (
    <section aria-labelledby="availability-title" className="overflow-hidden rounded-lg bg-white ring-1 ring-slate-200/70">
      <div className="bg-brand-blue px-6 py-5 text-white">
        <h2 id="availability-title" className="text-xl font-bold">Consultation availability</h2>
        <p className="mt-1 text-sm text-blue-100">{fee(service.fee_minor)} · {service.duration_minutes} min</p>
      </div>
      <div className="space-y-5 p-5 sm:p-6">
        <form method="get" action={`/doctors/${encodeURIComponent(doctor.slug)}#availability`} className="grid gap-3">
          <label className="text-sm font-semibold text-brand-navy">
            Consultation mode
            <select name="mode" defaultValue={service.mode} className={controlClass}>
              {doctor.services.map((option) => <option key={option.mode} value={option.mode}>{modeLabel(option.mode)}</option>)}
            </select>
          </label>
          <label className="min-w-0 text-sm font-semibold text-brand-navy">
            Date (India time)
            <input type="date" required name="date" min={today} defaultValue={date} className={controlClass} />
          </label>
          <Button type="submit">Check times</Button>
        </form>
        {!result ? (
          <p role="alert" className="text-sm text-slate-700">Availability could not be loaded. Try checking times again.</p>
        ) : result.data.length ? (
          <ul aria-label="Available times in IST" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {result.data.map((slot) => (
              <li key={slot.start} className="rounded-md bg-surface px-2 py-2 text-center text-sm font-semibold text-brand-blue">
                {timeFormat.format(new Date(slot.start))}
              </li>
            ))}
          </ul>
        ) : (
          <p role="status" className="rounded-md bg-surface p-3 text-sm text-slate-700">No times available for this date and mode. Try another date.</p>
        )}
        <p className="text-sm text-slate-600">Online booking is coming soon.</p>
      </div>
    </section>
  );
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
          <Suspense fallback={<p role="status">Loading availability…</p>}>
            <Availability doctor={d} query={query} />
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
