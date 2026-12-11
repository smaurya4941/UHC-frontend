"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/premium/Avatar";
import { ModeBadge, PaymentBadge, Pill, StatusBadge } from "@/components/premium/Badge";
import { Icon, type IconName } from "@/components/ui/Icon";
import { PATIENT_APPOINTMENTS, fee, modeLabel } from "@/lib/demo/data";
import { useNow } from "@/lib/demo/useNow";
import { Panel } from "./PortalShell";
import { relativeUntil, resolveAppointment } from "./helpers";

const CUTOFF_HOURS = 2;

export function AppointmentDetail({ reference }: { reference: string }) {
  const now = useNow();
  const [cancelled, setCancelled] = useState(false);
  const [dialog, setDialog] = useState(false);
  const raw = PATIENT_APPOINTMENTS.find((a) => a.reference === reference);
  if (!raw) {
    return (
      <div className="rounded-3xl bg-white p-12 text-center shadow-soft">
        <p className="font-semibold text-ink">Appointment not found.</p>
        <Link href="/demo/patient/appointments" className="mt-3 inline-block text-brand-blue hover:underline">
          Back to appointments
        </Link>
      </div>
    );
  }
  if (now === null) return <div className="h-[70vh] animate-pulse rounded-3xl bg-slate-100" />;

  const a = resolveAppointment(raw, now);
  const status = cancelled ? "cancelled" : a.status;
  const active = status === "confirmed" || status === "pending_confirmation";
  const beforeCutoff = a.start - now > CUTOFF_HOURS * 3600000;
  const joinOpen = a.start - now <= 15 * 60000;

  const timeline: { icon: IconName; title: string; note: string; tone: string }[] = [
    { icon: "file", title: "Request sent", note: "By you", tone: "bg-sky-500" },
    ...(a.status !== "pending_confirmation" && a.status !== "expired" ? [{ icon: "check" as const, title: "Confirmed", note: "By the clinic", tone: "bg-emerald-500" }] : []),
    ...(a.status === "completed" ? [{ icon: "stethoscope" as const, title: "Consultation completed", note: a.doctorObj.name, tone: "bg-violet-500" }] : []),
    ...(a.prescription ? [{ icon: "file" as const, title: "Prescription issued", note: "Version 1", tone: "bg-teal-500" }] : []),
    ...(a.status === "expired" ? [{ icon: "clock" as const, title: "Request expired", note: "Not confirmed in time", tone: "bg-slate-400" }] : []),
    ...(status === "cancelled" ? [{ icon: "x" as const, title: "Cancelled", note: cancelled ? "By you, just now" : "By the clinic", tone: "bg-rose-500" }] : []),
  ];

  return (
    <div className="space-y-6">
      <Link href="/demo/patient/appointments" className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-brand-blue">
        <Icon name="arrowLeft" className="h-4 w-4" /> All appointments
      </Link>

      {/* Header */}
      <section className="relative overflow-hidden rounded-[2rem] bg-white p-6 shadow-soft ring-1 ring-slate-200/70 md:p-8">
        <div className="absolute inset-x-0 top-0 h-2 bg-vibrant-gradient" />
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <Avatar initials={a.doctorObj.initials} tone={a.doctorObj.tone} size="xl" />
            <div>
              <p className="font-mono text-sm text-slate-500">{a.reference}</p>
              <h1 className="text-2xl font-extrabold text-ink md:text-3xl">{a.doctorObj.name}</h1>
              <p className="text-slate-500">{a.spec.name}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <StatusBadge status={status} />
                <PaymentBadge payment={cancelled ? "not_required" : a.payment} />
                <ModeBadge mode={a.mode} />
              </div>
            </div>
          </div>
          <div className="rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-200 md:text-right">
            <p className="text-sm text-slate-500">{a.longDay}</p>
            <p className="font-display text-2xl font-extrabold text-ink">{a.timeLabel}</p>
            <p className="text-xs text-slate-500">India Standard Time{active && a.start > now ? ` · ${relativeUntil(a.start - now)}` : ""}</p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          {/* Access */}
          {active && (
            <Panel title={a.mode === "online" ? "Online consultation" : "Visit details"}>
              {a.mode === "online" ? (
                <div className="flex flex-col gap-4 rounded-2xl bg-gradient-to-br from-violet-50 to-sky-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-violet text-white">
                      <Icon name="video" />
                    </span>
                    <p className="text-sm text-slate-700">
                      {status === "pending_confirmation" ? "The video link is shared after the clinic confirms." : joinOpen ? "Your consultation room is open." : `Join opens at ${a.joinOpensAt} ${["today", "tomorrow"].includes(a.day.toLowerCase()) ? a.day.toLowerCase() : `on ${a.day}`} (15 minutes before).`}
                    </p>
                  </div>
                  <button disabled={!joinOpen || status !== "confirmed"} className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-brand-gradient px-5 py-2.5 font-semibold text-white shadow-glow disabled:cursor-not-allowed disabled:bg-none disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none">
                    <Icon name="video" className="h-4 w-4" /> Join consultation
                  </button>
                </div>
              ) : (
                <div className="flex items-start gap-4 rounded-2xl bg-gradient-to-br from-teal-50 to-emerald-50 p-5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-teal-dark text-white">
                    <Icon name="mapPin" />
                  </span>
                  <div className="text-sm text-slate-700">
                    <p className="font-bold text-ink">{a.doctorObj.room}, UHC Tower</p>
                    <p>Sector 62, Noida (demo address). Please check in at the ground-floor reception 10 minutes early.</p>
                  </div>
                </div>
              )}
            </Panel>
          )}

          <Panel title="Details">
            <dl className="grid gap-4 sm:grid-cols-2">
              {[
                ["Consultation", `${modeLabel(a.mode)} · ${a.service.duration_minutes} min`],
                ["Fee", fee(a.service.fee_minor)],
                ["Payment", cancelled ? "No payment required" : a.payment === "paid" ? `Paid ${fee(a.service.fee_minor)} at reception (cash)` : a.payment === "unpaid" ? "Pay at reception or as instructed" : "No payment required"],
                ["Cancellation", `Free up to ${CUTOFF_HOURS} hours before the start`],
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-slate-50 p-4">
                  <dt className="text-xs font-semibold text-slate-500">{k}</dt>
                  <dd className="mt-1 font-semibold text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            {a.reason && (
              <div className="mt-4 rounded-2xl border border-slate-200 p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  Reason for visit <Pill tone="slate" icon="lock">Private</Pill>
                </p>
                <p className="mt-2 text-ink">{a.reason}</p>
              </div>
            )}
          </Panel>

          {a.prescription && (
            <Panel title="Prescription">
              <div className="flex items-center gap-4 rounded-2xl bg-teal-50 p-4 ring-1 ring-teal-100">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-teal-dark shadow-soft">
                  <Icon name="file" />
                </span>
                <div className="flex-1 text-sm">
                  <p className="font-bold text-ink">Prescription · Version 1</p>
                  <p className="text-slate-500">PDF · issued by {a.doctorObj.name}</p>
                </div>
                <button className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-brand-teal-dark shadow-soft">
                  <Icon name="download" className="h-4 w-4" /> Download
                </button>
              </div>
            </Panel>
          )}
        </div>

        <div className="space-y-6">
          <Panel title="Actions">
            <div className="space-y-3">
              {active && (beforeCutoff || status === "pending_confirmation") && (
                <>
                  {status === "confirmed" && (
                    <button className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 p-4 text-left text-sm font-semibold text-ink hover:border-brand-blue/40">
                      <Icon name="calendar" className="h-5 w-5 text-brand-blue" /> Request a new time
                    </button>
                  )}
                  <button onClick={() => setDialog(true)} className="flex w-full items-center gap-3 rounded-2xl border border-rose-200 p-4 text-left text-sm font-semibold text-rose-700 hover:bg-rose-50">
                    <Icon name="x" className="h-5 w-5" /> {status === "pending_confirmation" ? "Cancel request" : "Cancel appointment"}
                  </button>
                </>
              )}
              {active && !beforeCutoff && status === "confirmed" && <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">Changes within {CUTOFF_HOURS} hours of the appointment must be made by phone: +91 120 400 0000.</p>}
              {!active && (
                <Link href={`/doctors/${a.doctorObj.slug}#book`} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-gradient p-4 text-sm font-semibold text-white shadow-glow">
                  <Icon name="calendar" className="h-5 w-5" /> {status === "completed" ? "Book a follow-up" : "Book again"}
                </Link>
              )}
              <Link href={`/doctors/${a.doctorObj.slug}`} className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 p-4 text-sm font-semibold text-ink hover:border-brand-blue/40">
                <Icon name="user" className="h-5 w-5 text-brand-blue" /> View doctor profile
              </Link>
            </div>
          </Panel>

          <Panel title="Activity">
            <ol className="relative space-y-5 border-l-2 border-slate-100 pl-6">
              {timeline.map((t) => (
                <li key={t.title} className="relative">
                  <span className={`absolute top-0.5 -left-[2.1rem] flex h-7 w-7 items-center justify-center rounded-full text-white ring-4 ring-white ${t.tone}`}>
                    <Icon name={t.icon} className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </span>
                  <p className="font-semibold text-ink">{t.title}</p>
                  <p className="text-sm text-slate-500">{t.note}</p>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>

      {dialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="cancel-title">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-lift">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
              <Icon name="alert" />
            </span>
            <h2 id="cancel-title" className="mt-4 text-xl font-extrabold text-ink">
              Cancel this {status === "pending_confirmation" ? "request" : "appointment"}?
            </h2>
            <p className="mt-2 text-sm text-slate-600">This time will be released for other patients. Payment status will not change automatically.</p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button onClick={() => setDialog(false)} className="rounded-xl px-5 py-2.5 font-semibold text-ink hover:bg-slate-100" autoFocus>
                Keep it
              </button>
              <button
                onClick={() => {
                  setCancelled(true);
                  setDialog(false);
                }}
                className="rounded-xl bg-rose-600 px-5 py-2.5 font-semibold text-white hover:bg-rose-700"
              >
                Yes, cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
