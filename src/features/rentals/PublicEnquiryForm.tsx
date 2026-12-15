"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { ApiError } from "@/lib/api";
import { errorText, fieldErrors, newKey, send, useQuery, useSiteInfo } from "./api";
import type { Page, PublicClinic } from "./types";
import { inputClass, Labelled, textareaClass } from "./ui";

type Specialty = { slug: string; name: string };

/**
 * The guest rental enquiry (no account). One Idempotency-Key per attempt: a retry of the SAME request reuses it so a
 * lost response cannot create a second enquiry; if the person edits the form the key is renewed. An enquiry reserves nothing.
 */
export function PublicEnquiryForm({ clinicId, onClinicChange, lockClinic = false }: { clinicId: string; onClinicChange?: (id: string) => void; lockClinic?: boolean }) {
  const site = useSiteInfo() as ({ rental?: { consent_version: string } } & Record<string, unknown>) | null;
  const clinics = useQuery<Page<PublicClinic>>("/clinics?per_page=50&sort=room");
  const specialties = useQuery<{ data: Specialty[] }>("/specializations");
  const specialtyListId = useId();
  const consentNoticeId = useId();
  const attempt = useRef<{ body: string; key: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [done, setDone] = useState<string | null>(null);
  const fields = fieldErrors(error);
  const first = (k: string) => fields[k]?.[0];
  const consentVersion = site?.rental?.consent_version;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    if (!consentVersion) {
      setError("The enquiry form could not load the contact terms. Refresh the page and try again.");
      return;
    }
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? "").trim();
    const body = {
      name: text("name"), phone: text("phone"), email: text("email") || null, specialty: text("specialty"),
      clinic_id: clinicId || null, requirements: text("requirements") || null,
      consent: true, consent_version: consentVersion, website: text("website"),
    };
    const json = JSON.stringify(body);
    if (attempt.current?.body !== json) attempt.current = { body: json, key: newKey() };
    setBusy(true);
    setError(null);
    try {
      const res = await send<{ reference: string }>("POST", "/rental-enquiries", body, attempt.current.key);
      setDone(res.data.reference);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div role="status" className="rounded-lg border border-slate-200 bg-white p-6 md:p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-md bg-surface text-brand-teal-dark"><Icon name="check" className="h-6 w-6" strokeWidth={2.5} /></span>
        <h3 className="mt-4 text-2xl font-bold text-brand-navy">Thank you, we have your enquiry</h3>
        <p className="mt-2 text-slate-700">Your reference is <strong className="font-mono">{done}</strong>. Please keep it for your records.</p>
        <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm text-slate-700">
          <li>Our leasing team will contact you on the mobile number you gave.</li>
          <li>You can then arrange to see the room and talk through the terms.</li>
          <li>Sending an enquiry does not reserve a clinic. A room is committed only after an agreement is signed with us.</li>
        </ol>
        <button type="button" onClick={() => { attempt.current = null; setDone(null); }} className="mt-5 min-h-11 text-sm font-semibold text-brand-blue hover:underline">Send another enquiry</button>
      </div>
    );
  }

  const rateLimited = error instanceof ApiError && error.status === 429;
  return (
    <form onSubmit={submit} className="space-y-3 rounded-lg border border-slate-200 bg-white p-5 md:p-6">
      <h2 className="text-xl font-bold text-brand-navy">Send a rental enquiry</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Name" name="name" autoComplete="name" minLength={2} maxLength={150} required error={first("name")} />
        <Field label="Mobile number" name="phone" type="tel" autoComplete="tel" required placeholder="+91 98100 00000" error={first("phone")} />
        <Field label="Email (optional)" name="email" type="email" autoComplete="email" maxLength={254} error={first("email")} />
        <Field label="Specialization" name="specialty" list={specialtyListId} minLength={2} maxLength={150} placeholder="Type or choose a specialization" required error={first("specialty")} />
        <datalist id={specialtyListId}>
          {specialties.data?.data.map(({ slug, name }) => <option key={slug} value={name} />)}
        </datalist>
        <Labelled label="Preferred clinic" error={first("clinic_id")}>
          <select value={clinicId} disabled={lockClinic} onChange={(e) => onClinicChange?.(e.target.value)} className={inputClass}>
            <option value="">No preference</option>
            {clinics.data?.data.map((c) => <option key={c.id} value={c.id}>{c.title} · {c.floor}{c.availability.status !== "available" ? " (check availability)" : ""}</option>)}
          </select>
        </Labelled>
        <Labelled label="What are you looking for? (optional)" error={first("requirements")}>
          <textarea name="requirements" rows={1} maxLength={2000} className={textareaClass} placeholder="Room size, facilities or other needs" />
        </Labelled>
      </div>
      {/* Honeypot: invisible and unreachable for people and screen readers. Bots fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Website<input name="website" type="text" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {error != null && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-800">
          {rateLimited ? "You have sent several enquiries recently. Please wait a while, or call us." : errorText(error, typeof error === "string" ? error : undefined)}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p id={consentNoticeId} className="max-w-md text-sm text-slate-600">By sending this enquiry, you agree that UHC may contact you about it.</p>
        <Button type="submit" loading={busy} aria-describedby={consentNoticeId}>{busy ? "Sending…" : "Send enquiry"}</Button>
      </div>
    </form>
  );
}
