import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "@/components/ui/Icon";
import { Avatar } from "@/components/premium/Avatar";
import { DoctorPreviewGrid } from "@/components/premium/DoctorPreviewGrid";
import { NextAvailable } from "@/components/premium/NextAvailable";
import { Container } from "@/components/premium/Section";
import { SlotPicker } from "@/features/demo/SlotPicker";
import { DOCTORS, doctorBySlug, fee, modeLabel, specializationOf } from "@/lib/demo/data";
import { formatTime } from "@/lib/demo/time";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function generateStaticParams() {
  return DOCTORS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/doctors/[slug]">): Promise<Metadata> {
  const d = doctorBySlug((await params).slug);
  if (!d) return { title: "Doctor not found" };
  const spec = specializationOf(d.specialization).name;
  return {
    title: `${d.name}, ${spec}`,
    description: `${d.name} (${d.qualifications}), ${d.experience_years} years of experience. Request an online or in-clinic consultation at Unified Health Clinics.`,
  };
}

async function Profile({ params, searchParams }: PageProps<"/doctors/[slug]">) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const d = doctorBySlug(slug);
  if (!d) notFound();
  const spec = specializationOf(d.specialization);
  const mode = d.services.find((service) => service.mode === query.mode)?.mode;
  const related = DOCTORS.filter((x) => x.slug !== d.slug && (x.specialization === d.specialization || x.services.some((s) => d.services.some((t) => t.mode === s.mode)))).slice(0, 3);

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
            <Avatar initials={d.initials} size="md" className="sm:h-24 sm:w-24 sm:text-2xl" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-sm bg-white px-2 py-1 text-xs font-semibold text-brand-navy">
                  <Icon name={spec.icon} className="h-3.5 w-3.5" /> {spec.name}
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
                {d.room && (
                  <span className="inline-flex items-center gap-1.5">
                    <Icon name="mapPin" className="h-4 w-4 text-brand-blue" /> {d.room}
                  </span>
                )}
              </div>
              <NextAvailable slug={d.slug} mode={mode} className="mt-4" />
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
                  {s.duration_minutes} minutes · {s.mode === "online" ? "Video link shared by the doctor" : d.room}
                </p>
              </div>
            ))}
          </section>

          <section className="rounded-lg bg-white p-6 ring-1 ring-slate-200/70 md:p-8">
            <h2 className="text-2xl font-extrabold text-ink">About</h2>
            <p className="mt-3 leading-relaxed text-slate-600">{d.biography}</p>
            <h3 className="mt-8 text-sm font-bold tracking-wider text-slate-500 uppercase">Areas of focus</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {d.focus.map((f) => (
                <li key={f} className="rounded-full bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-200">
                  {f}
                </li>
              ))}
            </ul>
          </section>

          <div className="grid gap-6 md:grid-cols-2">
            <section className="rounded-lg bg-white p-6 ring-1 ring-slate-200/70">
              <h2 className="text-xl font-extrabold text-ink">Education</h2>
              <ol className="mt-4 space-y-4">
                {d.education.map((e) => (
                  <li key={e.title} className="flex gap-3">
                    <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-blue-50 text-brand-blue">
                      <Icon name="award" className="h-4 w-4" />
                    </span>
                    <span>
                      <strong className="block text-ink">{e.title}</strong>
                      <span className="text-sm text-slate-500">{e.place}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </section>
            <section className="rounded-lg bg-white p-6 ring-1 ring-slate-200/70">
              <h2 className="text-xl font-extrabold text-ink">Weekly hours</h2>
              <p className="text-xs text-slate-500">India Standard Time</p>
              <ul className="mt-3 space-y-1.5 text-sm">
                {WEEKDAYS.map((w, i) => {
                  const blocks = d.schedule.filter((b) => b.weekdays.includes(i + 1));
                  return (
                    <li key={w} className="flex items-start justify-between gap-3 border-b border-slate-100 pb-1.5 last:border-0">
                      <span className="w-10 font-semibold text-ink">{w}</span>
                      <span className="flex-1 text-right text-slate-600">
                        {blocks.length ? (
                          blocks.map((b) => (
                            <span key={b.start} className="block">
                              {formatTime(b.start)} – {formatTime(b.end)}
                              <span className="ml-1.5 inline-flex gap-0.5 align-middle">
                                {b.modes.map((m) => (
                                  <Icon key={m} name={m === "online" ? "video" : "building"} className="h-3.5 w-3.5 text-slate-400" />
                                ))}
                              </span>
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-400">Closed</span>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          <section className="flex gap-4 rounded-lg bg-amber-50 p-6 ring-1 ring-amber-200">
            <Icon name="info" className="h-6 w-6 shrink-0 text-amber-600" />
            <div className="text-sm text-amber-900">
              <p className="font-bold">Good to know</p>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                <li>Free cancellation up to 2 hours before your appointment.</li>
                <li>Pay at the clinic reception or as instructed. There is no online card payment.</li>
                <li>For emergencies call 112. Do not use this site.</li>
              </ul>
            </div>
          </section>
        </div>

        <aside className="row-start-1 min-w-0 scroll-mt-24 lg:sticky lg:top-24 lg:col-start-2 lg:self-start" id="book">
          <SlotPicker key={mode ?? "default"} slug={d.slug} initialMode={mode} />
        </aside>
      </Container>

      {related.length > 0 && (
        <section className="border-t border-slate-200 bg-surface py-8">
          <Container>
            <h2 className="text-2xl font-extrabold text-ink">You may also consider</h2>
            <div className="mt-4"><DoctorPreviewGrid doctors={related} /></div>
          </Container>
        </section>
      )}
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
