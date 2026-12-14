"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Field, SelectField, Checkbox } from "@/components/ui/Field";
import { Spinner } from "@/components/ui/Spinner";
import { ApiError } from "@/lib/api";
import { AppointmentList } from "./AppointmentList";
import { AppointmentRows, RescheduleRows } from "./AppointmentRows";
import { errorText, newKey, post, useClock, useQuery, useSiteInfo } from "./api";
import { dateLong, fee, modeLabel, range, until, ymd } from "./format";
import { DateTimePicker, ModeChoice } from "./SlotPicker";
import type { Appointment, BookableDoctor, Mode, PatientSummary, RescheduleRequest, Slot } from "./types";
import { DoctorPhoto, EmptyState, ErrorBlock, LinkButton, LoadingBlock, PageHeading, PersonAvatar, SectionCard, Tabs } from "./ui";

/** UI-REC-001: today's board, grouped by doctor, with quick actions. Refreshes every 60 s. */
export function StaffToday({ base }: { base: string }) {
  const clock = useClock(60_000);
  const [picked, setPicked] = useState<string | null>(null);
  const day = picked ?? (clock === null ? null : ymd(clock));
  const [doctor, setDoctor] = useState("");
  const [term, setTerm] = useState("");
  const query = useQuery<{ data: Appointment[] }>(day ? `/appointments?as=staff&from=${day}&to=${day}&per_page=100` : null, { pollMs: 60_000 });
  const all = useMemo(() => (query.data?.data ?? []).filter((a) => !["cancelled", "rejected", "expired"].includes(a.status)), [query.data]);
  const doctors = useMemo(() => [...new Map(all.map((a) => [a.doctor.id, a.doctor.name])).entries()], [all]);
  const t = term.trim().toLowerCase();
  const rows = all.filter((a) => (!doctor || a.doctor.id === doctor) && (!t || a.reference.toLowerCase().includes(t) || a.patient.name.toLowerCase().includes(t)));
  const groups = [...new Map(rows.map((a) => [a.doctor.id, a.doctor.name])).entries()];
  const count = (s: string) => all.filter((a) => a.status === s).length;
  const expiring = clock === null ? [] : all.filter((a) => a.status === "pending_confirmation" && a.expires_at && new Date(a.expires_at).getTime() - clock < 30 * 60_000);
  const field = "min-h-11 rounded-md border border-slate-400 bg-white px-3 text-base text-brand-navy focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/30";

  return (
    <div className="space-y-6">
      <PageHeading title="Today" subtitle={day ? dateLong(`${day}T12:00:00+05:30`) : undefined} action={<LinkButton href={`${base}/book`} icon="plus">Book for a patient</LinkButton>} />
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-sm font-semibold text-brand-navy">Date<input type="date" value={day ?? ""} onChange={(e) => e.target.value && setPicked(e.target.value)} className={field} /></label>
        <label className="flex flex-col gap-1 text-sm font-semibold text-brand-navy">Doctor
          <select value={doctor} onChange={(e) => setDoctor(e.target.value)} className={field}>
            <option value="">All doctors</option>
            {doctors.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label className="flex min-w-52 flex-1 flex-col gap-1 text-sm font-semibold text-brand-navy">Find on this page<input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Patient name or reference" className={field} /></label>
      </div>
      {query.error ? (
        <ErrorBlock message={errorText(query.error, "Today's appointments could not be loaded.")} onRetry={query.reload} />
      ) : !query.data ? (
        <LoadingBlock label="Loading appointments…" />
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {([["Awaiting confirmation", count("pending_confirmation")], ["Confirmed", count("confirmed")], ["In consultation", count("in_progress")], ["Completed", count("completed")]] as [string, number][]).map(([label, n]) => (
              <div key={label} className="rounded-lg bg-white p-4 ring-1 ring-slate-200/70">
                <dd className="text-3xl font-bold text-brand-navy">{n}</dd>
                <dt className="text-sm text-slate-600">{label}</dt>
              </div>
            ))}
          </dl>
          {expiring.length > 0 && (
            <p role="status" className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-amber-950">
              {expiring.length} request{expiring.length > 1 ? "s" : ""} will expire within 30 minutes. The soonest: {expiring[0].patient.name}, in {until(expiring[0].expires_at!, clock!)}.
            </p>
          )}
          {groups.length === 0 ? (
            <EmptyState image="/clinics/waiting-lounge.webp" alt="The clinic waiting lounge" title="No appointments on this day" action={<LinkButton href={`${base}/book`} icon="plus">Book for a patient</LinkButton>} />
          ) : (
            groups.map(([id, name]) => (
              <section key={id} aria-label={name} className="space-y-3">
                <h2 className="flex items-center gap-3 text-lg font-bold text-brand-navy">{name}</h2>
                <AppointmentRows rows={rows.filter((a) => a.doctor.id === id)} audience="staff" base={base} onChanged={query.reload} quick={["confirm", "reject", "check_in", "cancel", "no_show"]} />
              </section>
            ))
          )}
        </>
      )}
    </div>
  );
}

/** UI-REC-002 / UI-ADM-008: search every appointment, or work the change-request queue. */
export function StaffAppointmentsPage({ base }: { base: string }) {
  const [tab, setTab] = useState<"all" | "changes">("all");
  const changes = useQuery<{ data: RescheduleRequest[]; meta: { total: number } }>("/reschedules?status=pending&per_page=50", { pollMs: 30_000 });
  return (
    <>
      <PageHeading title="Appointments" subtitle="Search by reference, patient name or phone. Times are India Standard Time (IST)." action={<LinkButton href={`${base}/book`} icon="plus">Book for a patient</LinkButton>} />
      <Tabs label="Appointment views" value={tab} onChange={setTab} tabs={[{ key: "all", label: "All appointments" }, { key: "changes", label: "Change requests", count: changes.data?.meta.total }]} />
      <div role="tabpanel" className="mt-6">
        {tab === "all" ? (
          <AppointmentList audience="staff" base={base} as="staff" perPage={25} search initialFrom="" initialTo="" quick={["confirm", "reject", "check_in"]} />
        ) : changes.error ? (
          <ErrorBlock message={errorText(changes.error)} onRetry={changes.reload} />
        ) : !changes.data ? (
          <LoadingBlock />
        ) : changes.data.data.length === 0 ? (
          <EmptyState image="/clinics/waiting-lounge.webp" alt="The clinic waiting lounge" title="No change requests are waiting" />
        ) : (
          <RescheduleRows rows={changes.data.data} base={base} onChanged={changes.reload} />
        )}
      </div>
    </>
  );
}

function PatientSearch({ onPick, picked }: { onPick: (p: PatientSummary) => void; picked: PatientSummary | null }) {
  const [term, setTerm] = useState("");
  const q = term.trim();
  const result = useQuery<{ data: PatientSummary[] }>(q.length >= 3 ? `/patients?q=${encodeURIComponent(q)}` : null);
  return (
    <div className="space-y-3">
      <Field label="Search patient" value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Name, phone, email or patient id" hint="Type at least 3 characters. Phone matches on the last 4 or more digits." />
      {q.length >= 3 && !!result.error && <ErrorBlock message={errorText(result.error)} onRetry={result.reload} />}
      {q.length >= 3 && result.data && (
        result.data.data.length === 0 ? (
          <p className="text-sm text-slate-700">No patient found. <Link href="/reception/patients" className="font-semibold text-brand-blue underline">Create a record</Link> first.</p>
        ) : (
          <ul className="divide-y divide-slate-100 rounded-lg ring-1 ring-slate-200">
            {result.data.data.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => onPick(p)} aria-pressed={picked?.id === p.id} className={`flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left hover:bg-surface ${picked?.id === p.id ? "bg-brand-blue/10" : ""}`}>
                  <PersonAvatar name={p.name} size="sm" />
                  <span><strong className="block text-brand-navy">{p.name}</strong><span className="text-sm text-slate-600">{[p.phone, p.email, p.assisted ? "Created by reception" : "Has an account"].filter(Boolean).join(" · ")}</span></span>
                </button>
              </li>
            ))}
          </ul>
        )
      )}
    </div>
  );
}

/** UI-REC-003: book for a patient who is at the desk or on the phone. */
export function AssistedBooking({ base }: { base: string }) {
  const site = useSiteInfo();
  const [patient, setPatient] = useState<PatientSummary | null>(null);
  const [doctorId, setDoctorId] = useState("");
  const [mode, setMode] = useState<Mode>("in_clinic");
  const [slot, setSlot] = useState<Slot | null>(null);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState<null | "book" | "confirm">(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0);
  const [done, setDone] = useState<Appointment | null>(null);
  const [key, setKey] = useState(newKey);
  const doctors = useQuery<{ data: BookableDoctor[] }>("/doctors?per_page=100");
  const doctor = doctors.data?.data.find((d) => d.id === doctorId) ?? null;

  function chooseDoctor(id: string) {
    setDoctorId(id);
    const d = doctors.data?.data.find((x) => x.id === id);
    if (d && !d.services.some((s) => s.mode === mode)) setMode(d.services[0]?.mode ?? "in_clinic");
    setSlot(null);
  }

  async function submit(confirm: boolean) {
    if (!patient || !doctor || !slot || !site || busy) return;
    setBusy(confirm ? "confirm" : "book");
    setProblem(null);
    try {
      const a = await post<Appointment>("/appointments", {
        doctor_id: doctor.id, patient_id: patient.id, mode, starts_at: slot.start,
        quoted_fee_minor: slot.fee_minor, quoted_duration_minutes: slot.duration_minutes,
        consent: true, consent_version: site.booking.terms_version, confirm,
      }, key);
      setDone(a);
    } catch (error) {
      if (error instanceof ApiError && ["SLOT_UNAVAILABLE", "QUOTE_CHANGED"].includes(error.code)) {
        setSlot(null);
        setRefresh((n) => n + 1);
        setKey(newKey());
      }
      setProblem(errorText(error));
    } finally {
      setBusy(null);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <SectionCard title={done.status === "confirmed" ? "Appointment confirmed" : "Request recorded, awaiting confirmation"}>
          <p className="text-slate-800"><span className="font-mono font-bold">{done.reference}</span> · {done.patient.name} with {done.doctor.name}<br />{dateLong(done.starts_at)}, {range(done.starts_at, done.ends_at)}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <LinkButton href={`${base}/appointments/${done.reference}`}>Open appointment</LinkButton>
            <button type="button" onClick={() => { setDone(null); setPatient(null); setSlot(null); setConsent(false); setKey(newKey()); }} className="min-h-12 rounded-lg border border-slate-300 bg-white px-6 font-semibold text-brand-navy hover:border-brand-blue">Book another</button>
          </div>
        </SectionCard>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeading title="Book for a patient" subtitle="The patient does not need an account. Clinical notes are entered by the patient or the doctor, never here." />
      <SectionCard title="1. Patient">
        {patient && <p className="mb-3 rounded-lg bg-surface p-3 text-sm"><strong>{patient.name}</strong> selected. <button type="button" onClick={() => setPatient(null)} className="font-semibold text-brand-blue underline">Change</button></p>}
        {!patient && <PatientSearch picked={patient} onPick={setPatient} />}
        {!patient && <p className="mt-3 text-sm text-slate-600">Not found? <Link href="/reception/patients" className="font-semibold text-brand-blue underline">Create a patient record</Link>.</p>}
      </SectionCard>
      {patient && (
        <SectionCard title="2. Doctor and mode">
          {doctors.error ? <ErrorBlock message={errorText(doctors.error)} onRetry={doctors.reload} /> : !doctors.data ? <LoadingBlock /> : (
            <div className="space-y-4">
              <ul className="grid gap-2 sm:grid-cols-2">
                {doctors.data.data.map((d) => (
                  <li key={d.id}>
                    <button type="button" aria-pressed={doctorId === d.id} onClick={() => chooseDoctor(d.id)} className={`flex min-h-16 w-full items-center gap-3 rounded-lg p-3 text-left ring-1 ${doctorId === d.id ? "bg-brand-blue/10 ring-2 ring-brand-blue" : "ring-slate-200 hover:ring-brand-blue"}`}>
                      <DoctorPhoto slug={d.slug} name={d.name} size="sm" />
                      <span><strong className="block text-brand-navy">{d.name}</strong><span className="text-sm text-slate-600">{d.specializations.join(", ")}</span></span>
                    </button>
                  </li>
                ))}
              </ul>
              {doctor && <ModeChoice services={doctor.services} mode={mode} onChange={(m) => { setMode(m); setSlot(null); }} location={doctor.location} />}
            </div>
          )}
        </SectionCard>
      )}
      {patient && doctor && (
        <SectionCard title="3. Time">
          <DateTimePicker slug={doctor.slug} mode={mode} selected={slot?.start ?? null} onSelect={setSlot} refreshKey={refresh} />
        </SectionCard>
      )}
      {patient && doctor && slot && (
        <SectionCard title="4. Review">
          <p className="text-slate-800"><strong>{patient.name}</strong> with <strong>{doctor.name}</strong><br />{dateLong(slot.start)}, {range(slot.start, slot.end)} · {modeLabel(mode)} · {fee(slot.fee_minor)}</p>
          <div className="mt-4">
            <Checkbox label="The patient has agreed to these booking terms and the cancellation policy (verbally or in person)." checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          </div>
          {problem && <p role="alert" className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm font-semibold text-amber-950">{problem}</p>}
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" disabled={!consent || !!busy} onClick={() => submit(true)} className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-brand-blue px-6 font-semibold text-white hover:bg-brand-blue-dark disabled:opacity-60">{busy === "confirm" && <Spinner className="h-4 w-4" />} Book and confirm</button>
            <button type="button" disabled={!consent || !!busy} onClick={() => submit(false)} className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-slate-300 bg-white px-6 font-semibold text-brand-navy hover:border-brand-blue disabled:opacity-60">{busy === "book" && <Spinner className="h-4 w-4" />} Send for doctor confirmation</button>
          </div>
        </SectionCard>
      )}
      {!patient && problem && <p role="alert">{problem}</p>}
    </div>
  );
}

type Dup = { id: string; name: string; phone: string | null; email: string | null }[];

/** UI-REC-004/005: find an existing patient or record a new one (adults only, duplicates are reviewed first). */
export function PatientsPage() {
  const [picked, setPicked] = useState<PatientSummary | null>(null);
  const [form, setForm] = useState({ full_name: "", phone: "", email: "", date_of_birth: "", gender: "", adult_confirmed: false });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [problem, setProblem] = useState<string | null>(null);
  const [dups, setDups] = useState<Dup | null>(null);
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<{ name: string } | null>(null);
  const set = (k: keyof typeof form, v: string | boolean) => setForm((f) => ({ ...f, [k]: v }));

  async function save(confirmNew: boolean) {
    setBusy(true); setProblem(null); setErrors({});
    try {
      const body: Record<string, unknown> = { ...form, confirm_new: confirmNew };
      for (const k of ["email", "date_of_birth", "gender"] as const) if (!form[k]) delete body[k];
      await post("/patients", body);
      setCreated({ name: form.full_name });
      setDups(null);
      setForm({ full_name: "", phone: "", email: "", date_of_birth: "", gender: "", adult_confirmed: false });
    } catch (error) {
      if (error instanceof ApiError && error.code === "POSSIBLE_DUPLICATE") setDups((error.details.matches as Dup) ?? []);
      else if (error instanceof ApiError && error.status === 422) { setErrors(error.errors as Record<string, string[]>); setProblem("Please correct the highlighted fields."); }
      else setProblem(errorText(error));
    } finally { setBusy(false); }
  }
  const err = (k: string) => errors[k]?.[0];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeading title="Patients" subtitle="Look up a patient, or record someone who does not have an account." />
      <SectionCard title="Find a patient">
        <PatientSearch picked={picked} onPick={setPicked} />
        {picked && <p className="mt-3 text-sm"><strong>{picked.name}</strong> · <Link href="/reception/book" className="font-semibold text-brand-blue underline">Book an appointment</Link></p>}
      </SectionCard>
      <SectionCard title="New patient record">
        {created && <p role="status" className="mb-4 rounded-lg bg-green-50 p-3 text-sm font-semibold text-green-900">Record created for {created.name}. <Link href="/reception/book" className="underline">Book an appointment</Link></p>}
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); save(false); }} noValidate>
          <Field label="Full name" required value={form.full_name} onChange={(e) => set("full_name", e.target.value)} error={err("full_name")} className="sm:col-span-2" />
          <Field label="Mobile number" required inputMode="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} error={err("phone")} hint="Indian mobile, e.g. 98765 43210" />
          <Field label="Email (optional)" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} error={err("email")} />
          <Field label="Date of birth (optional)" type="date" value={form.date_of_birth} onChange={(e) => set("date_of_birth", e.target.value)} error={err("date_of_birth")} />
          <SelectField label="Gender (optional)" value={form.gender} onChange={(e) => set("gender", e.target.value)} error={err("gender")}>
            <option value="">Not stated</option><option value="female">Female</option><option value="male">Male</option><option value="other">Other</option><option value="prefer_not_to_say">Prefer not to say</option>
          </SelectField>
          <div className="sm:col-span-2"><Checkbox label="I confirm this patient is 18 or older." checked={form.adult_confirmed} onChange={(e) => set("adult_confirmed", e.target.checked)} error={err("adult_confirmed")} /></div>
          {problem && <p role="alert" className="text-sm font-semibold text-red-800 sm:col-span-2">{problem}</p>}
          {dups && (
            <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-4 sm:col-span-2">
              <p className="font-semibold text-amber-950">This phone or email already belongs to a record:</p>
              <ul className="mt-2 space-y-1 text-sm">{dups.map((d) => <li key={d.id}>{d.name} · {d.phone ?? d.email}</li>)}</ul>
              <div className="mt-3 flex flex-wrap gap-3">
                <Link href="/reception/book" className="inline-flex min-h-11 items-center rounded-lg bg-brand-blue px-5 font-semibold text-white">Use the existing patient</Link>
                <button type="button" disabled={busy} onClick={() => save(true)} className="min-h-11 rounded-lg border border-slate-400 bg-white px-5 font-semibold text-brand-navy">Create a separate record anyway</button>
              </div>
            </div>
          )}
          <div className="sm:col-span-2"><button type="submit" disabled={busy} className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-brand-blue px-8 font-semibold text-white hover:bg-brand-blue-dark disabled:opacity-60">{busy && <Spinner className="h-4 w-4" />} Create record</button></div>
        </form>
      </SectionCard>
    </div>
  );
}
