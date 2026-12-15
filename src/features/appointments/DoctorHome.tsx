"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import type { RecordDetail } from "@/features/doctors/types";
import { AppointmentActions } from "./actions";
import { AppointmentRows } from "./AppointmentRows";
import { errorText, useClock, useQuery } from "./api";
import { addDays, dayLabel, dayOf, range, time, until, ymd } from "./format";
import type { Appointment } from "./types";
import { AttendancePill, ErrorBlock, LoadingBlock, MissingLinkPill, ModePill, PersonAvatar, SectionCard } from "./ui";

const BASE = "/doctor";
/** Statuses that count as a real visit on the doctor's calendar (pending requests are shown separately). */
const BOOKED = new Set(["confirmed", "in_progress", "completed"]);
const href = (a: Appointment) => `${BASE}/appointments/${a.reference}`;

type List = { data: Appointment[]; meta: { total: number } };

/**
 * UI-DOC-001: the doctor's home. Before publication it leads with the onboarding checklist; after it,
 * alerts, the consultation running now (or the next one), the first pending requests, today's queue and a week strip.
 * Polls every 60 s while the tab is visible; the Refresh button reloads everything at once.
 */
export function DoctorHome() {
  const clock = useClock(30_000);
  const [today] = useState(() => ymd(Date.now()));
  const profile = useQuery<{ data: RecordDetail }>("/doctor/profile");
  const week = useQuery<List>(`/appointments?as=doctor&from=${today}&to=${addDays(today, 6)}&per_page=100`, { pollMs: 60_000 });
  const pending = useQuery<List>("/appointments?as=doctor&status=pending_confirmation&per_page=3", { pollMs: 60_000 });
  const changes = useQuery<{ meta: { total: number } }>("/reschedules?status=pending&per_page=1", { pollMs: 60_000 });

  const refresh = () => {
    week.reload();
    pending.reload();
    changes.reload();
    profile.reload();
  };
  const busy = week.loading || pending.loading;
  const updated = week.updatedAt ?? pending.updatedAt;

  const d = profile.data?.data;
  const rows = week.data?.data ?? [];
  const todayRows = rows.filter((a) => ymd(a.starts_at) === today && BOOKED.has(a.status));
  const now = rows.find((a) => a.status === "in_progress");
  const next = rows.find((a) => a.status === "confirmed" && (clock === null || new Date(a.ends_at).getTime() > clock));
  // Online visits in the next 24 hours with no video link yet (or one that must be re-confirmed after a time change).
  const missing = rows.filter(
    (a) =>
      a.mode === "online" &&
      (a.status === "confirmed" || a.status === "in_progress") &&
      a.meeting_link !== null &&
      (!a.meeting_link.set || a.meeting_link.reconfirm_needed) &&
      clock !== null &&
      new Date(a.ends_at).getTime() > clock &&
      new Date(a.starts_at).getTime() - clock < 86_400_000,
  );
  const reviewCount = d?.review_list?.length ?? 0;
  const waiting = pending.data?.meta.total ?? 0;
  const changeCount = changes.data?.meta.total ?? 0;
  const unpublished = d !== undefined && !d.published;
  const quiet = unpublished && rows.length === 0 && waiting === 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-brand-blue">{dayOf(today, { weekday: "long", day: "numeric", month: "long" })} · IST</p>
          <h1 className="text-[1.75rem] leading-tight font-bold text-brand-navy md:text-3xl">{d ? `Welcome, ${d.name}` : "Today"}</h1>
        </div>
        <div className="flex items-center gap-3 text-sm text-slate-600">
          {updated !== undefined && <span aria-live="polite">Updated {time(new Date(updated).toISOString())}</span>}
          <button
            type="button"
            onClick={refresh}
            disabled={busy}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 font-semibold text-brand-navy hover:border-brand-blue disabled:opacity-60"
          >
            <Icon name="activity" className="h-4 w-4" /> {busy ? "Refreshing…" : "Refresh"}
          </button>
        </div>
      </div>

      {profile.error ? <ErrorBlock message={errorText(profile.error, "Your profile could not be loaded.")} onRetry={profile.reload} /> : d && unpublished && <Checklist d={d} />}

      {(missing.length > 0 || reviewCount > 0 || changeCount > 0) && (
        <div className="grid gap-3 md:grid-cols-2">
          {missing.map((a) => (
            <Alert key={a.reference} icon="video" tone="amber" href={href(a)} action={a.meeting_link?.set ? "Re-confirm link" : "Add link"}>
              {a.meeting_link?.set ? "Re-confirm the video link" : "No video link yet"} for <strong>{a.patient.name}</strong>, {dayLabel(a.starts_at, clock).toLowerCase()} at {time(a.starts_at)}
              {clock !== null && new Date(a.starts_at).getTime() > clock ? ` (in ${until(a.starts_at, clock)})` : ""}.
            </Alert>
          ))}
          {changeCount > 0 && (
            <Alert icon="calendar" tone="blue" href="/doctor/requests" action="Review">
              {changeCount} patient{changeCount > 1 ? "s have" : " has"} asked for a new time.
            </Alert>
          )}
          {reviewCount > 0 && (
            <Alert icon="list" tone="slate" href="/doctor/review-list" action="Open review list">
              {reviewCount} future appointment{reviewCount > 1 ? "s need" : " needs"} review because your profile is not public.
            </Alert>
          )}
        </div>
      )}

      {week.error ? (
        <ErrorBlock message={errorText(week.error, "Your appointments could not be loaded.")} onRetry={week.reload} />
      ) : !week.data ? (
        <LoadingBlock label="Loading your day…" />
      ) : (
        !quiet && (
          <>
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
              <NowNext appointment={now ?? next} running={!!now} clock={clock} onChanged={refresh} />
              <Pending query={pending} total={waiting} onChanged={refresh} />
            </div>
            <WeekStrip today={today} rows={rows} />
            <SectionCard title="Today's queue" action={<Link href="/doctor/appointments" className="text-sm font-semibold text-brand-blue hover:underline">All appointments</Link>}>
              {todayRows.length === 0 ? (
                <p className="text-slate-700">No confirmed appointments today.</p>
              ) : (
                <AppointmentRows rows={todayRows} audience="doctor" base={BASE} onChanged={refresh} quick={["check_in", "start", "complete", "no_show"]} />
              )}
            </SectionCard>
          </>
        )
      )}
    </div>
  );
}

const ALERT_TONE = {
  amber: "border-amber-300 bg-amber-50 text-amber-950",
  blue: "border-sky-200 bg-sky-50 text-brand-navy",
  slate: "border-slate-200 bg-white text-slate-800",
} as const;

function Alert({ icon, tone, href, action, children }: { icon: IconName; tone: keyof typeof ALERT_TONE; href: string; action: string; children: React.ReactNode }) {
  return (
    <div role="status" className={`flex items-start gap-3 rounded-lg border p-4 text-sm ${ALERT_TONE[tone]}`}>
      <Icon name={icon} className="mt-0.5 h-5 w-5 shrink-0" />
      <p className="flex-1">{children}</p>
      <Link href={href} className="shrink-0 font-semibold text-brand-blue underline-offset-2 hover:underline">
        {action}
      </Link>
    </div>
  );
}

/** "In consultation now" (with Complete) or the next confirmed visit (with Check in / Start when allowed). */
function NowNext({ appointment: a, running, clock, onChanged }: { appointment?: Appointment; running: boolean; clock: number | null; onChanged: () => void }) {
  if (!a) {
    return (
      <SectionCard title="Next consultation">
        <p className="text-slate-700">Nothing else is booked for the next 7 days.</p>
        <Link href="/doctor/availability" className="mt-3 inline-block text-sm font-semibold text-brand-blue hover:underline">
          Check your availability
        </Link>
      </SectionCard>
    );
  }
  const soon = clock !== null && new Date(a.starts_at).getTime() > clock ? `in ${until(a.starts_at, clock)}` : null;
  return (
    <section className={`rounded-lg border-l-4 bg-white p-5 ring-1 ring-slate-200/70 md:p-6 ${running ? "border-teal-600" : "border-brand-blue"}`}>
      <p className={`text-xs font-bold tracking-wide uppercase ${running ? "text-teal-700" : "text-brand-blue"}`}>{running ? "In consultation now" : "Next consultation"}</p>
      <div className="mt-3 flex items-center gap-4">
        <PersonAvatar name={a.patient.name} size="lg" />
        <div className="min-w-0">
          <Link href={href(a)} className="block truncate text-xl font-bold text-brand-navy hover:text-brand-blue">
            {a.patient.name}
          </Link>
          <p className="text-slate-700">
            {dayLabel(a.starts_at, clock)}, {range(a.starts_at, a.ends_at)}
            {soon && !running ? <span className="font-semibold text-brand-navy"> · {soon}</span> : null}
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <ModePill mode={a.mode} />
        <AttendancePill appointment={a} />
        <MissingLinkPill appointment={a} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
        <AppointmentActions appointment={a} audience="doctor" base={BASE} onChanged={onChanged} compact only={["check_in", "start", "complete"]} />
        <Link href={href(a)} className="inline-flex min-h-9 items-center rounded-md border border-slate-300 px-3 text-sm font-semibold text-brand-navy hover:border-brand-blue">
          Open
        </Link>
      </div>
    </section>
  );
}

/** The first 3 bookings waiting for an answer, with inline Confirm and Decline (UI-DOC-001). */
function Pending({ query, total, onChanged }: { query: { data?: List; error?: unknown; reload: () => void }; total: number; onChanged: () => void }) {
  const clock = useClock(30_000);
  return (
    <SectionCard
      title="Waiting for your answer"
      action={
        <Link href="/doctor/requests" className="text-sm font-semibold text-brand-blue hover:underline">
          View all{total > 0 ? ` (${total})` : ""}
        </Link>
      }
    >
      {query.error ? (
        <ErrorBlock message={errorText(query.error, "Requests could not be loaded.")} onRetry={query.reload} />
      ) : !query.data ? (
        <p className="text-sm text-slate-600">Loading…</p>
      ) : query.data.data.length === 0 ? (
        <p className="text-slate-700">No booking requests are waiting.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {query.data.data.map((a) => (
            <li key={a.reference} className="space-y-2 py-3 first:pt-0 last:pb-0">
              <div className="flex items-center gap-3">
                <PersonAvatar name={a.patient.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <Link href={href(a)} className="block truncate font-semibold text-brand-navy hover:text-brand-blue">
                    {a.patient.name}
                  </Link>
                  <p className="text-sm text-slate-600">
                    {dayLabel(a.starts_at, clock)}, {range(a.starts_at, a.ends_at).replace(" IST", "")}
                  </p>
                </div>
                <ModePill mode={a.mode} />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <AppointmentActions appointment={a} audience="doctor" base={BASE} onChanged={onChanged} compact only={["confirm", "reject"]} />
                {a.expires_at && clock !== null && <span className="text-xs font-semibold text-amber-800">Expires in {until(a.expires_at, clock)}</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

/** Booked visits per day for the next 7 days. Counts only, no revenue (UI-DOC-001). */
function WeekStrip({ today, rows }: { today: string; rows: Appointment[] }) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  return (
    <section aria-label="Your next 7 days" className="rounded-lg bg-white p-4 ring-1 ring-slate-200/70 md:p-5">
      <h2 className="mb-3 text-sm font-bold text-brand-navy">Your next 7 days</h2>
      <ol className="grid grid-cols-7 gap-1.5 md:gap-3">
        {days.map((day, i) => {
          const count = rows.filter((a) => ymd(a.starts_at) === day && BOOKED.has(a.status)).length;
          return (
            <li key={day} className={`rounded-lg px-1 py-2 text-center md:py-3 ${i === 0 ? "bg-brand-navy text-white" : "bg-surface text-brand-navy"}`}>
              <span className={`block text-[11px] font-semibold uppercase md:text-xs ${i === 0 ? "text-white/80" : "text-slate-600"}`}>{i === 0 ? "Today" : dayOf(day, { weekday: "short" })}</span>
              <span className="block text-xs md:text-sm">{dayOf(day, { day: "numeric" })}</span>
              <span className="mt-1 block font-display text-xl font-bold md:text-2xl">{count}</span>
              <span className="sr-only">{count === 1 ? "appointment" : "appointments"}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

type Step = { label: string; done: boolean; note?: string; href?: string; cta?: string };

/** UI-DOC-001 before publication: what is still needed before patients can book. */
function Checklist({ d }: { d: RecordDetail }) {
  const inClinic = d.configured_services.some((s) => s.mode === "in_clinic" && s.enabled);
  const verification: Record<string, string> = { under_review: "Under review", rejected: "Changes requested", revoked: "Revoked", draft: "Not submitted" };
  const steps: Step[] = [
    { label: "Profile photo", done: !!d.photo_url, note: d.photo_pending ? "Waiting for UHC review" : undefined, href: "/doctor/profile", cta: "Upload" },
    { label: "Biography and languages", done: !!d.biography && d.languages.length > 0, href: "/doctor/profile", cta: "Complete" },
    { label: "Specialization added", done: d.specializations.length > 0, note: "Assigned by UHC" },
    {
      label: "Credentials verified",
      done: d.verification_status === "verified",
      note: verification[d.verification_status],
      href: d.verification_status === "under_review" ? undefined : "/doctor/verification",
      cta: "Open",
    },
    { label: "Consultation modes and fees", done: d.services.length > 0, href: "/doctor/profile?tab=consultation", cta: "Set up" },
    { label: "Weekly availability (at least one interval)", done: d.weekly.length > 0, href: "/doctor/availability", cta: "Set up" },
    ...(inClinic ? [{ label: "In-clinic location", done: !!d.location, note: "Set by UHC admin" }] : []),
    { label: "Published by UHC admin", done: d.published, note: "Waiting" },
  ];
  const done = steps.filter((s) => s.done).length;

  return (
    <section className="rounded-lg bg-white p-5 ring-1 ring-slate-200/70 md:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-brand-navy">Get ready to receive bookings</h2>
          <p className="text-sm text-slate-600">Patients can book you once every step is complete and UHC publishes your profile.</p>
        </div>
        <span className="text-sm font-semibold text-brand-navy">
          {done} of {steps.length} done
        </span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
        <div className="h-full rounded-full bg-brand-blue" style={{ width: `${Math.round((done / steps.length) * 100)}%` }} />
      </div>
      {d.review_reason && <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-950">UHC feedback: {d.review_reason}</p>}
      <ul className="mt-4 divide-y divide-slate-100">
        {steps.map((s) => (
          <li key={s.label} className="flex min-h-12 items-center gap-3 py-2">
            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${s.done ? "bg-emerald-600 text-white" : "ring-2 ring-slate-300"}`}>
              {s.done && <Icon name="check" className="h-4 w-4" strokeWidth={3} />}
              <span className="sr-only">{s.done ? "Done:" : "To do:"}</span>
            </span>
            <span className={`flex-1 text-sm ${s.done ? "text-slate-600" : "font-semibold text-brand-navy"}`}>{s.label}</span>
            {!s.done &&
              (s.href ? (
                <Link href={s.href} className="inline-flex items-center gap-1 text-sm font-semibold text-brand-blue hover:underline">
                  {s.note && <span className="font-normal text-slate-600">{s.note} ·</span>} {s.cta} <Icon name="arrowRight" className="h-4 w-4" />
                </Link>
              ) : (
                <span className="text-sm text-slate-600">{s.note}</span>
              ))}
          </li>
        ))}
      </ul>
    </section>
  );
}
