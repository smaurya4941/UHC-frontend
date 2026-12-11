"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Avatar } from "@/components/premium/Avatar";
import { ModeBadge, Pill } from "@/components/premium/Badge";
import { Icon } from "@/components/ui/Icon";
import { PATIENT, doctorBySlug, fee, modeLabel, specializationOf, type Mode } from "@/lib/demo/data";
import { formatDay, formatTime, fromMinutes, istParts, toMinutes } from "@/lib/demo/time";
import { useNow } from "@/lib/demo/useNow";

const STEPS = ["Mode", "Date & time", "Review", "Requested"];
const REASON_MAX = 1000;
/** Pending requests expire if the clinic doesn't confirm in time (backend setting booking.pending_expiry_minutes). */
const EXPIRY_MINUTES = 120;

function Stepper({ current }: { current: number }) {
  return (
    <ol className="flex items-center gap-2" aria-label={`Step ${current + 1} of ${STEPS.length}`}>
      {STEPS.map((s, i) => {
        const done = i < current;
        const on = i === current;
        return (
          <li key={s} className="flex flex-1 items-center gap-2">
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold transition ${
                done ? "bg-emerald-500 text-white" : on ? "bg-brand-gradient text-white shadow-glow" : "bg-slate-100 text-slate-400"
              }`}
            >
              {done ? <Icon name="check" className="h-4 w-4" strokeWidth={3} /> : i + 1}
            </span>
            <span className={`hidden text-sm font-semibold sm:block ${on ? "text-ink" : "text-slate-400"}`}>{s}</span>
            {i < STEPS.length - 1 && <span className={`h-0.5 flex-1 rounded-full ${done ? "bg-emerald-400" : "bg-slate-200"}`} />}
          </li>
        );
      })}
    </ol>
  );
}

export function BookingFlow({ slug, mode, date, time }: { slug: string; mode: Mode; date: string; time: string }) {
  const doctor = doctorBySlug(slug)!;
  const spec = specializationOf(doctor.specialization);
  const service = doctor.services.find((s) => s.mode === mode)!;
  const now = useNow();
  const [reason, setReason] = useState("");
  const [adult, setAdult] = useState(false);
  const [terms, setTerms] = useState(false);
  const [state, setState] = useState<"review" | "sending" | "done">("review");
  const [showErrors, setShowErrors] = useState(false);
  const [copied, setCopied] = useState(false);

  const reference = `UHC-24-${1000 + ((toMinutes(time) + Number(date.slice(-2)) * 7) % 900)}`;
  const end = fromMinutes(toMinutes(time) + service.duration_minutes);
  const when = `${formatDay(date, { weekday: "long", day: "numeric", month: "long" })} · ${formatTime(time)} – ${formatTime(end)} IST`;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!adult || !terms) {
      setShowErrors(true);
      return;
    }
    setState("sending");
    window.setTimeout(() => setState("done"), 1100);
  };

  if (state === "done") {
    const confirmBy = now === null ? null : formatTime(fromMinutes((istParts(now).minutes + EXPIRY_MINUTES) % (24 * 60)));
    return (
      <div className="mx-auto max-w-2xl">
        <Stepper current={3} />
        <div className="relative mt-8 overflow-hidden rounded-[2rem] bg-white p-8 text-center shadow-lift ring-1 ring-slate-200/70 md:p-12">
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-emerald-50 to-transparent" />
          <span className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lift">
            <Icon name="check" className="h-10 w-10" strokeWidth={3} />
          </span>
          <h1 className="relative mt-6 text-3xl font-extrabold text-ink">Appointment requested</h1>
          <p className="relative mt-2 text-slate-600">Your request has been sent to {doctor.name}&apos;s clinic.</p>

          <div className="relative mt-6 inline-flex items-center gap-3 rounded-2xl bg-slate-50 px-5 py-3 ring-1 ring-slate-200">
            <span className="text-sm text-slate-500">Reference</span>
            <span className="font-mono text-lg font-bold text-ink">{reference}</span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(reference);
                setCopied(true);
              }}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-brand-blue"
              aria-label="Copy reference"
            >
              <Icon name={copied ? "check" : "copy"} className="h-4 w-4" />
            </button>
          </div>
          <div className="relative mt-4">
            <Pill tone="amber" icon="clock">
              Awaiting confirmation
            </Pill>
          </div>

          <div className="relative mx-auto mt-8 max-w-md rounded-2xl border border-slate-200 p-5 text-left text-sm">
            <p className="font-semibold text-ink">{when}</p>
            <p className="mt-1 text-slate-600">
              {modeLabel(mode)} · {fee(service.fee_minor)} · {doctor.name}
            </p>
            <p className="mt-3 flex gap-2 text-slate-600">
              <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" />
              <span>
                We&apos;ll confirm {confirmBy ? <>by <strong className="text-ink">{confirmBy} IST today</strong></> : "within 2 hours"}. If it isn&apos;t confirmed by then, the request expires and the time is released.
              </span>
            </p>
          </div>

          <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/demo/patient/appointments" className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-gradient px-6 py-3 font-semibold text-white shadow-glow">
              View my appointments <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
            <Link href="/doctors" className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-6 py-3 font-semibold text-ink hover:border-brand-blue/40">
              Back to doctors
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <Stepper current={2} />
      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <form onSubmit={submit} className="space-y-6 rounded-[2rem] bg-white p-6 shadow-lift ring-1 ring-slate-200/70 md:p-8" noValidate>
          <div>
            <h1 className="text-3xl font-extrabold text-ink">Review your request</h1>
            <p className="mt-1 text-slate-600">Check the details below, then send your request to the clinic.</p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-blue-50/60 p-4 text-sm ring-1 ring-blue-100">
            <Avatar initials={PATIENT.initials} tone="coral" size="sm" />
            <span className="text-slate-700">
              Booking as <strong className="text-ink">{PATIENT.name}</strong> (demo patient)
            </span>
          </div>

          <div>
            <label htmlFor="reason" className="flex items-center justify-between text-sm font-semibold text-ink">
              Reason for visit <span className="font-normal text-slate-400">Optional</span>
            </label>
            <textarea
              id="reason"
              value={reason}
              maxLength={REASON_MAX}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              placeholder="e.g. Follow-up on blood test results"
              className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-ink outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
              aria-describedby="reason-hint"
            />
            <p id="reason-hint" className="mt-1 flex justify-between text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Icon name="lock" className="h-3.5 w-3.5" /> Private: only you and your doctor can see this
              </span>
              <span>
                {reason.length}/{REASON_MAX}
              </span>
            </p>
          </div>

          <fieldset className="space-y-3">
            <legend className="sr-only">Confirmations</legend>
            {(
              [
                [adult, setAdult, "I confirm I am 18 or older and booking for myself."],
                [terms, setTerms, "I agree to the consultation terms and privacy policy."],
              ] as const
            ).map(([value, set, label]) => (
              <label key={label} className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${value ? "border-brand-blue bg-blue-50/40" : showErrors ? "border-rose-300 bg-rose-50/40" : "border-slate-200"}`}>
                <input type="checkbox" checked={value} onChange={(e) => set(e.target.checked)} className="mt-0.5 h-5 w-5 accent-[#075da5]" aria-invalid={showErrors && !value} />
                <span className="text-sm text-slate-700">{label}</span>
              </label>
            ))}
            {showErrors && (!adult || !terms) && (
              <p role="alert" className="text-sm font-medium text-rose-700">
                Please tick both boxes to send your request.
              </p>
            )}
          </fieldset>

          <p className="flex items-start gap-2 rounded-2xl bg-rose-50 p-4 text-sm text-rose-900 ring-1 ring-rose-100">
            <Icon name="alert" className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
            <span>
              Emergency? Call <strong>112</strong> or go to the nearest emergency department. Do not use this site.
            </span>
          </p>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-between">
            <Link href={`/doctors/${slug}?mode=${mode}#book`} className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold text-slate-600 hover:bg-slate-50">
              <Icon name="arrowLeft" className="h-4 w-4" /> Change time
            </Link>
            <button
              type="submit"
              disabled={state === "sending"}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-gradient px-8 py-3 font-semibold text-white shadow-glow transition hover:brightness-110 disabled:opacity-70"
            >
              {state === "sending" ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Sending request…
                </>
              ) : (
                <>
                  Request appointment <Icon name="arrowRight" className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Summary */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-[2rem] bg-white shadow-lift ring-1 ring-slate-200/70">
            <div className="bg-brand-gradient p-6 text-white">
              <div className="flex items-center gap-3">
                <Avatar initials={doctor.initials} tone={doctor.tone} size="md" className="ring-2 ring-white/50" />
                <div>
                  <p className="font-display font-bold">{doctor.name}</p>
                  <p className="text-sm text-blue-100">{spec.name}</p>
                </div>
              </div>
            </div>
            <dl className="divide-y divide-slate-100 px-6 text-sm">
              <div className="flex items-center justify-between py-4">
                <dt className="text-slate-500">Mode</dt>
                <dd>
                  <ModeBadge mode={mode} />
                </dd>
              </div>
              <div className="py-4">
                <dt className="text-slate-500">Date & time</dt>
                <dd className="mt-1 font-semibold text-ink">{when}</dd>
              </div>
              <div className="py-4">
                <dt className="text-slate-500">Where</dt>
                <dd className="mt-1 font-semibold text-ink">{mode === "online" ? "Online: link shared by the doctor before the appointment" : `${doctor.room}, UHC Tower`}</dd>
              </div>
              <div className="flex items-center justify-between py-4">
                <dt className="text-slate-500">Consultation fee</dt>
                <dd className="font-display text-2xl font-extrabold text-ink">{fee(service.fee_minor)}</dd>
              </div>
            </dl>
            <p className="bg-slate-50 px-6 py-4 text-xs text-slate-500">Pay at the clinic or as instructed. No online payment. Free cancellation up to 2 hours before.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
