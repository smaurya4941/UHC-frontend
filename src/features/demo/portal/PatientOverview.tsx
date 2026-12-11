"use client";

import Link from "next/link";
import { Avatar } from "@/components/premium/Avatar";
import { ModeBadge, PaymentBadge, StatusBadge } from "@/components/premium/Badge";
import { Icon, type IconName } from "@/components/ui/Icon";
import { PATIENT, PATIENT_APPOINTMENTS, TONES, specializationOf } from "@/lib/demo/data";
import { formatDay, istParts } from "@/lib/demo/time";
import { useNow } from "@/lib/demo/useNow";
import { Panel } from "./PortalShell";
import { greeting, relativeUntil, resolveAppointment } from "./helpers";

export function PatientOverview() {
  const now = useNow();
  if (now === null) return <div className="h-[70vh] animate-pulse rounded-3xl bg-slate-100" />;

  const all = PATIENT_APPOINTMENTS.map((a) => resolveAppointment(a, now));
  const upcoming = all.filter((a) => a.dayOffset >= 0 && (a.status === "confirmed" || a.status === "pending_confirmation")).sort((a, b) => a.start - b.start);
  const next = upcoming.find((a) => a.status === "confirmed");
  const pending = upcoming.filter((a) => a.status === "pending_confirmation");
  const prescriptions = all.filter((a) => a.prescription);
  const doctors = [...new Map(all.filter((a) => a.status === "completed").map((a) => [a.doctorObj.slug, a.doctorObj])).values()];

  const stats: { icon: IconName; label: string; value: number; tone: keyof typeof TONES }[] = [
    { icon: "calendar", label: "Upcoming", value: upcoming.length, tone: "blue" },
    { icon: "clock", label: "Awaiting confirmation", value: pending.length, tone: "amber" },
    { icon: "file", label: "Prescriptions", value: prescriptions.length, tone: "teal" },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <section className="relative overflow-hidden rounded-[2rem] bg-vibrant-gradient p-7 text-white shadow-lift md:p-9">
        <div className="absolute inset-0 bg-dots opacity-20" />
        <div className="absolute -top-16 -right-10 h-56 w-56 rounded-full bg-white/10" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold text-blue-100">{formatDay(istParts(now).ymd, { weekday: "long", day: "numeric", month: "long" })}</p>
            <h1 className="mt-1 text-3xl font-extrabold md:text-4xl">
              {greeting(now)}, {PATIENT.firstName}
            </h1>
            <p className="mt-2 text-blue-50">Here&apos;s your care at a glance.</p>
          </div>
          <Link href="/doctors" className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-white px-6 py-3 font-semibold text-brand-navy shadow-soft transition hover:-translate-y-0.5 md:self-auto">
            <Icon name="plus" className="h-5 w-5" /> Book appointment
          </Link>
        </div>
        <div className="relative mt-7 grid grid-cols-3 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl bg-white/15 p-4 backdrop-blur">
              <Icon name={s.icon} className="h-5 w-5 text-white/80" />
              <p className="mt-2 font-display text-3xl font-extrabold">{s.value}</p>
              <p className="text-xs text-blue-100">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        {/* Next appointment */}
        {next ? (
          <Panel title="Next appointment" action={<span className="text-sm font-semibold text-brand-blue">{relativeUntil(next.start - now)}</span>}>
            <div className="flex flex-col gap-5 md:flex-row md:items-center">
              <Avatar initials={next.doctorObj.initials} tone={next.doctorObj.tone} size="xl" />
              <div className="flex-1">
                <div className="flex flex-wrap gap-2">
                  <StatusBadge status={next.status} />
                  <PaymentBadge payment={next.payment} />
                  <ModeBadge mode={next.mode} />
                </div>
                <h3 className="mt-3 text-2xl font-extrabold text-ink">{next.doctorObj.name}</h3>
                <p className="text-slate-500">{next.spec.name}</p>
                <p className="mt-3 flex items-center gap-2 font-semibold text-ink">
                  <Icon name="calendar" className="h-5 w-5 text-brand-blue" /> {next.day} · {next.timeLabel} IST
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              {next.mode === "online" ? (
                next.start - now > 15 * 60000 ? (
                  <p className="flex items-center gap-2 text-sm text-slate-600">
                    <Icon name="lock" className="h-4 w-4" /> Join opens {next.day.toLowerCase() === "today" ? "today" : next.day.toLowerCase()} at {next.joinOpensAt} (15 min before)
                  </p>
                ) : (
                  <p className="text-sm font-semibold text-emerald-700">Your consultation is open</p>
                )
              ) : (
                <p className="flex items-center gap-2 text-sm text-slate-600">
                  <Icon name="mapPin" className="h-4 w-4" /> {next.doctorObj.room}, UHC Tower
                </p>
              )}
              <div className="flex gap-2">
                {next.mode === "online" && (
                  <button disabled={next.start - now > 15 * 60000} className="inline-flex items-center gap-2 rounded-xl bg-brand-gradient px-4 py-2 text-sm font-semibold text-white shadow-glow disabled:cursor-not-allowed disabled:bg-none disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none">
                    <Icon name="video" className="h-4 w-4" /> Join
                  </button>
                )}
                <Link href={`/demo/patient/appointments/${next.reference}`} className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-ink hover:border-brand-blue/40">
                  View details
                </Link>
              </div>
            </div>
          </Panel>
        ) : (
          <Panel title="Next appointment">
            <p className="text-slate-600">No upcoming appointments.</p>
          </Panel>
        )}

        {/* Needs attention */}
        <Panel title="Needs your attention">
          <ul className="space-y-3">
            {pending.map((a) => (
              <li key={a.reference}>
                <Link href={`/demo/patient/appointments/${a.reference}`} className="flex gap-3 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-100 transition hover:ring-amber-300">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-400 text-white">
                    <Icon name="clock" className="h-5 w-5" />
                  </span>
                  <span className="text-sm">
                    <strong className="block text-ink">Request {a.reference} awaiting confirmation</strong>
                    <span className="text-slate-600">
                      {a.doctorObj.name} · {a.day}, {a.timeLabel}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
            {prescriptions.slice(0, 1).map((a) => (
              <li key={a.reference}>
                <Link href="/demo/patient/prescriptions" className="flex gap-3 rounded-2xl bg-teal-50 p-4 ring-1 ring-teal-100 transition hover:ring-teal-300">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-teal-dark text-white">
                    <Icon name="file" className="h-5 w-5" />
                  </span>
                  <span className="text-sm">
                    <strong className="block text-ink">New prescription available</strong>
                    <span className="text-slate-600">
                      {a.doctorObj.name} · {a.day}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel
          title="Upcoming"
          action={
            <Link href="/demo/patient/appointments" className="text-sm font-semibold text-brand-blue hover:underline">
              View all
            </Link>
          }
        >
          <ul className="divide-y divide-slate-100">
            {upcoming.map((a) => (
              <li key={a.reference}>
                <Link href={`/demo/patient/appointments/${a.reference}`} className="flex items-center gap-4 py-3 transition hover:opacity-80">
                  <span className="flex w-14 shrink-0 flex-col items-center rounded-2xl bg-slate-50 py-2 ring-1 ring-slate-200">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">{formatDay(a.ymd, { month: "short" })}</span>
                    <span className="font-display text-xl font-extrabold text-ink">{formatDay(a.ymd, { day: "numeric" })}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <strong className="block truncate text-ink">{a.doctorObj.name}</strong>
                    <span className="text-sm text-slate-500">
                      {a.spec.name} · {a.timeLabel}
                    </span>
                  </span>
                  <span className="hidden sm:block">
                    <StatusBadge status={a.status} />
                  </span>
                  <Icon name="chevronRight" className="h-5 w-5 text-slate-300" />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Your doctors">
          <ul className="space-y-3">
            {doctors.map((d) => (
              <li key={d.slug} className="flex items-center gap-3 rounded-2xl p-2 hover:bg-slate-50">
                <Avatar initials={d.initials} tone={d.tone} size="md" />
                <span className="min-w-0 flex-1 text-sm">
                  <strong className="block truncate text-ink">{d.name}</strong>
                  <span className="text-slate-500">{specializationOf(d.specialization).name}</span>
                </span>
                <Link href={`/doctors/${d.slug}#book`} className="rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-brand-blue hover:bg-blue-100">
                  Book again
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
