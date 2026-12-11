"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { CLINICS, SPECIALIZATIONS } from "@/lib/demo/data";

const input =
  "mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-ink outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20";

type EnquiryFormProps = {
  title?: string;
  submitLabel?: string;
  kind?: "rental" | "contact";
  clinicSelection?: { slug: string; onChange: (slug: string) => void };
};

/** Rental enquiry (demo): validates in the browser and shows the confirmation screen. */
export function EnquiryForm({ title = "Send a rental enquiry", submitLabel = "Send enquiry", kind = "rental", clinicSelection }: EnquiryFormProps) {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const selectedRoom = CLINICS.find((clinic) => clinic.slug === clinicSelection?.slug);
  const waitlist = selectedRoom && selectedRoom.status !== "available";
  const clinics = clinicSelection ? CLINICS : CLINICS.filter((clinic) => clinic.status === "available");
  const fieldClass = clinicSelection
    ? "mt-1.5 block min-h-11 w-full rounded-md border border-slate-400 bg-white px-3 py-2 text-ink focus:border-brand-blue"
    : input;
  const panel = clinicSelection ? "rounded-lg border border-slate-200 bg-white" : "rounded-[2rem] bg-white shadow-lift ring-1 ring-slate-200/70";

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!e.currentTarget.reportValidity()) return;
    setState("sending");
    window.setTimeout(() => setState("done"), 900);
  };

  if (state === "done") {
    return (
      <div role={clinicSelection ? "status" : undefined} className={`flex h-full flex-col items-center justify-center text-center ${panel} ${clinicSelection ? "p-8" : "p-10"}`}>
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white">
          <Icon name="check" className="h-8 w-8" strokeWidth={3} />
        </span>
        <h3 className="mt-5 text-2xl font-extrabold text-ink">Thank you!</h3>
        <p className="mt-2 max-w-sm text-slate-600">
          {clinicSelection
            ? "You’ve completed the preview. Clinic enquiries and waitlist requests are simulated in this demo."
            : kind === "rental" ? "Our leasing team will call you within one working day to arrange a visit." : "Our reception team will get back to you within one working day."}
        </p>
        <p className="mt-4 rounded-xl bg-slate-50 px-4 py-2 font-mono text-sm text-slate-700">Ref: {kind === "rental" ? "ENQ-24-0318" : "MSG-24-0571"}</p>
        <button type="button" onClick={() => setState("idle")} className="mt-6 text-sm font-semibold text-brand-blue hover:underline">
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className={`space-y-4 ${panel} ${clinicSelection ? "p-5 md:p-7" : "p-6 md:p-8"}`}>
      <h3 className={clinicSelection ? "text-xl font-bold text-brand-navy" : "text-2xl font-extrabold text-ink"}>
        {waitlist ? "Join the clinic waitlist" : title}
      </h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-ink">
          Full name <span className="text-rose-600">*</span>
          <input required name="name" autoComplete="name" className={fieldClass} placeholder={kind === "rental" ? "Dr. Your Name" : "Your name"} />
        </label>
        <label className="block text-sm font-semibold text-ink">
          Mobile <span className="text-rose-600">*</span>
          <input required name="phone" type="tel" autoComplete="tel" pattern="^(\+91)?\s?[6-9]\d{4}\s?\d{5}$" title="Indian mobile number, e.g. +91 98100 00000" className={fieldClass} placeholder="+91 98100 00000" />
        </label>
        <label className="block text-sm font-semibold text-ink sm:col-span-2">
          Email <span className="text-rose-600">*</span>
          <input required name="email" type="email" autoComplete="email" className={fieldClass} placeholder="you@example.com" />
        </label>
        {kind === "rental" ? (
          <>
            <label className="block text-sm font-semibold text-ink">
              Specialization
              <select name="specialization" className={fieldClass}>
                {SPECIALIZATIONS.map((s) => (
                  <option key={s.slug}>{s.name}</option>
                ))}
                <option>Other</option>
              </select>
            </label>
            <label className="block text-sm font-semibold text-ink">
              Preferred clinic
              <select name="clinic" className={fieldClass} value={clinicSelection?.slug} onChange={clinicSelection && ((event) => clinicSelection.onChange(event.target.value))}>
                <option value="">No preference</option>
                {clinics.map((c) => (
                  <option key={c.slug} value={clinicSelection ? c.slug : c.name}>
                    {c.name}{c.status !== "available" && " (waitlist)"}
                  </option>
                ))}
              </select>
            </label>
          </>
        ) : (
          <label className="block text-sm font-semibold text-ink sm:col-span-2">
            Topic
            <select name="topic" className={fieldClass}>
              <option>Appointments</option>
              <option>Rent a clinic</option>
              <option>Feedback</option>
              <option>Something else</option>
            </select>
          </label>
        )}
        <label className="block text-sm font-semibold text-ink sm:col-span-2">
          Message
          <textarea name="message" rows={3} maxLength={1000} className={fieldClass} placeholder={kind === "rental" ? "Tell us about your practice and when you'd like to start" : "How can we help?"} />
        </label>
      </div>
      <button
        disabled={state === "sending"}
        className={`inline-flex w-full items-center justify-center gap-2 px-6 py-3.5 font-semibold text-white disabled:opacity-70 ${clinicSelection ? "rounded-md bg-brand-blue hover:bg-brand-blue-dark" : "rounded-xl bg-brand-gradient shadow-glow transition hover:brightness-110"}`}
      >
        {state === "sending" ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Icon name="message" className="h-4 w-4" />}
        {state === "sending" ? "Sending…" : waitlist ? "Join waitlist" : submitLabel}
      </button>
      <p className={`text-center text-xs ${clinicSelection ? "text-slate-600" : "text-slate-500"}`}>
        {clinicSelection ? "Demo form. Use sample contact details." : "We use your details only to respond to this enquiry."}
      </p>
    </form>
  );
}
