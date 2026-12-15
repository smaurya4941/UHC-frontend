"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { ApiError } from "@/lib/api";
import { AppointmentActions, RescheduleActions, RescheduleSummary } from "./actions";
import { errorText, useClock, useQuery, useSiteInfo } from "./api";
import { ConsultationPanels } from "@/features/consultation/ConsultationPanels";
import { dateLong, dateShort, fee, isActive, modeLabel, PAYMENT, range, time, until, type Audience } from "./format";
import type { Appointment, HistoryEvent, RescheduleRequest } from "./types";
import { AttendancePill, CopyReference, DoctorPhoto, ErrorBlock, LoadingBlock, MissingLinkPill, ModePill, PaymentPill, PersonAvatar, SectionCard, StatusPill, Timeline } from "./ui";

const WHERE_PHOTO = {
  online: { src: "/consult/hero-laptop-call.webp", alt: "A person on a video consultation at a laptop" },
  in_clinic: { src: "/clinics/building.webp", alt: "" },
} as const;

type Props = {
  reference: string;
  audience: Audience;
  /** Area prefix: "/dashboard", "/doctor", "/reception" or "/admin". */
  base: string;
};

/** One appointment for any audience. What is shown and which buttons appear is decided by the API response. */
export function AppointmentDetail({ reference, audience, base }: Props) {
  const clock = useClock(30_000);
  const site = useSiteInfo();
  const [rev, setRev] = useState(0);
  const query = useQuery<{ data: Appointment }>(`/appointments/${encodeURIComponent(reference)}?r=${rev}`, { pollMs: 60_000 });
  const history = useQuery<{ data: HistoryEvent[] }>(`/appointments/${encodeURIComponent(reference)}/history?r=${rev}`);
  const requests = useQuery<{ data: RescheduleRequest[] }>(`/appointments/${encodeURIComponent(reference)}/reschedules?r=${rev}`);
  const refresh = () => setRev((n) => n + 1);

  if (query.error) {
    const notFound = query.error instanceof ApiError && query.error.status === 404;
    return notFound ? (
      <div className="rounded-lg bg-white p-10 text-center ring-1 ring-slate-200/70">
        <p className="text-lg font-bold text-brand-navy">Appointment not found</p>
        <p className="mt-1 text-slate-600">It may not exist, or it is not part of your account.</p>
        <Link href={`${base}/appointments`} className="mt-4 inline-block font-semibold text-brand-blue hover:underline">
          Back to appointments
        </Link>
      </div>
    ) : (
      <ErrorBlock message={errorText(query.error, "The appointment could not be loaded.")} onRetry={query.reload} />
    );
  }
  if (!query.data) return <LoadingBlock label="Loading appointment…" />;

  const a = query.data.data;
  const pendingRequest = requests.data?.data.find((r) => r.status === "pending");
  const showDoctor = audience === "patient";
  const people = audience === "doctor" ? a.patient.name : a.doctor.name;
  const soon = clock !== null && isActive(a.status) && new Date(a.starts_at).getTime() > clock ? until(a.starts_at, clock) : null;
  const sourceNote = a.source === "patient" ? "Requested online by the patient" : `Booked by ${a.source === "admin" ? "an administrator" : "reception"} for the patient`;
  const where = WHERE_PHOTO[a.mode];
  const cutoff = site?.booking.cancel_cutoff_hours ?? 2;

  return (
    <div className="space-y-6">
      <Link href={`${base}/appointments`} className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-slate-600 hover:text-brand-blue">
        <Icon name="arrowLeft" className="h-4 w-4" /> All appointments
      </Link>

      <section className="rounded-lg bg-white p-6 ring-1 ring-slate-200/70 md:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            {showDoctor ? <DoctorPhoto slug={a.doctor.slug} name={a.doctor.name} size="xl" /> : <PersonAvatar name={a.patient.name} size="xl" />}
            <div>
              <CopyReference reference={a.reference} />
              <h1 className="text-2xl font-bold text-brand-navy md:text-3xl">{audience === "staff" ? a.patient.name : people}</h1>
              {audience === "staff" && <p className="text-slate-600">with {a.doctor.name}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                <StatusPill status={a.status} />
                <ModePill mode={a.mode} />
                <PaymentPill appointment={a} />
                {audience !== "patient" && <MissingLinkPill appointment={a} />}
                {audience !== "patient" && <AttendancePill appointment={a} />}
                {a.pending_reschedule && <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900 ring-1 ring-amber-200 ring-inset">Change requested</span>}
              </div>
            </div>
          </div>
          <div className="rounded-lg bg-surface p-5 md:text-right">
            <p className="text-sm text-slate-600">{dateLong(a.starts_at)}</p>
            <p className="font-display text-2xl font-bold text-brand-navy">{range(a.starts_at, a.ends_at)}</p>
            <p className="text-sm text-slate-600">India Standard Time{soon ? ` · in ${soon}` : ""}</p>
          </div>
        </div>
        {a.status === "pending_confirmation" && a.expires_at && clock !== null && (
          <p className="mt-5 rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
            {audience === "patient" ? "The clinic is reviewing your request." : "Waiting for confirmation."} It expires in {until(a.expires_at, clock)} if nobody confirms it.
          </p>
        )}
        {a.status_reason && !isActive(a.status) && (
          <p className="mt-5 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
            <span className="font-semibold">{a.status === "rejected" ? "Reason: " : "Note: "}</span>
            {a.status_reason}
          </p>
        )}
        {a.status === "expired" && audience === "patient" && <p className="mt-5 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">This request expired because it wasn&apos;t confirmed in time.</p>}
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          {pendingRequest && (
            <RescheduleSummary request={pendingRequest}>
              <RescheduleActions request={pendingRequest} onChanged={refresh} />
            </RescheduleSummary>
          )}

          <ConsultationPanels appointment={a} audience={audience} onChanged={refresh} />

          <section className="overflow-hidden rounded-lg bg-white ring-1 ring-slate-200/70 sm:grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div className="relative h-40 sm:h-auto sm:min-h-48">
              <Image src={where.src} alt={where.alt} fill sizes="(min-width: 640px) 260px, 100vw" className="object-cover" />
            </div>
            <div className="p-5 md:p-6">
              <h2 className="text-lg font-bold text-brand-navy">{a.mode === "online" ? "Online consultation" : "Visit details"}</h2>
              {a.mode === "online" ? (
                <p className="mt-2 text-sm text-slate-700">The doctor shares the video link before the appointment. It appears in the join card above once it opens.</p>
              ) : (
                <div className="mt-2 space-y-2 text-sm text-slate-700">
                  <p className="flex gap-2"><Icon name="mapPin" className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" /> <span><strong className="text-brand-navy">{a.location ?? "UHC clinic"}</strong>{site?.address ? <><br />{site.address}</> : null}</span></p>
                  <p>Please check in at the reception about 10 minutes early.</p>
                  {a.checked_in_at && <p className="font-semibold text-teal-800">Checked in at {time(a.checked_in_at)} IST.</p>}
                </div>
              )}
            </div>
          </section>

          <SectionCard title="Details">
            <dl className="grid gap-3 sm:grid-cols-2">
              {[
                ["Consultation", `${modeLabel(a.mode)} · ${a.duration_minutes} min`],
                ["Fee", fee(a.fee_minor)],
                ["Payment", PAYMENT[a.payment_status].detail],
                ["Cancellation", `Patients can cancel free up to ${cutoff} hour${cutoff === 1 ? "" : "s"} before the start`],
                ...(audience !== "patient" ? [["Booked", sourceNote]] : []),
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg bg-slate-50 p-4">
                  <dt className="text-xs font-semibold text-slate-600">{k}</dt>
                  <dd className="mt-1 font-semibold text-brand-navy">{v}</dd>
                </div>
              ))}
            </dl>
            {audience === "staff" && (
              <div className="mt-4 rounded-lg border border-slate-200 p-4 text-sm">
                <p className="font-semibold text-brand-navy">Patient contact</p>
                <p className="mt-1 text-slate-700">
                  {a.patient.phone ? <a href={`tel:${a.patient.phone}`} className="font-semibold text-brand-blue hover:underline">{a.patient.phone}</a> : "No phone"}
                  {a.patient.email ? ` · ${a.patient.email}` : ""}
                </p>
                <p className="mt-1 text-xs text-slate-500">Reason for visit is clinical information and is not shown to reception.</p>
              </div>
            )}
            {a.reason_for_visit && (
              <div className="mt-4 rounded-lg border border-slate-200 p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <Icon name="lock" className="h-3.5 w-3.5" /> Reason for visit · private
                </p>
                <p className="mt-2 whitespace-pre-wrap text-brand-navy">{a.reason_for_visit}</p>
              </div>
            )}
          </SectionCard>
        </div>

        <div className="space-y-6">
          <SectionCard title="Actions">
            {a.allowed_actions.length === 0 && Object.keys(a.blocked_reason).length === 0 ? (
              <div className="space-y-3 text-sm text-slate-700">
                <p>No actions are available for this appointment.</p>
                {audience === "patient" && !isActive(a.status) && (
                  <Link href={`/doctors/${a.doctor.slug}#availability`} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-blue px-4 font-semibold text-white hover:bg-brand-blue-dark">
                    <Icon name="calendar" className="h-4 w-4" /> Book again
                  </Link>
                )}
              </div>
            ) : (
              <AppointmentActions appointment={a} audience={audience} base={base} onChanged={refresh} />
            )}
            {audience === "patient" && (
              <Link href={`/doctors/${a.doctor.slug}`} className="mt-3 flex min-h-12 items-center gap-3 rounded-lg border border-slate-300 px-4 text-sm font-semibold text-brand-navy hover:border-brand-blue">
                <Icon name="user" className="h-4 w-4 text-brand-blue" /> View doctor profile
              </Link>
            )}
          </SectionCard>

          {audience === "doctor" && <EarlierVisits patientId={a.patient.id} reference={a.reference} />}

          <SectionCard title="Activity">
            {history.error ? <ErrorBlock message="Activity could not be loaded." onRetry={history.reload} /> : !history.data ? <p className="text-sm text-slate-600">Loading…</p> : <Timeline events={history.data.data} viewer={audience} doctorName={a.doctor.name} />}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}

/**
 * UI-DOC-004 history: this patient's earlier visits with THIS doctor only. The API scopes `as=doctor`
 * lists to the signed-in doctor, so other doctors' visits can never appear here.
 */
function EarlierVisits({ patientId, reference }: { patientId: string; reference: string }) {
  const query = useQuery<{ data: Appointment[]; meta: { total: number } }>(`/appointments?as=doctor&patient_id=${encodeURIComponent(patientId)}&scope=past&per_page=10`);
  const rows = (query.data?.data ?? []).filter((v) => v.reference !== reference);
  return (
    <SectionCard title="Earlier visits with you">
      {query.error ? (
        <ErrorBlock message="Earlier visits could not be loaded." onRetry={query.reload} />
      ) : !query.data ? (
        <p className="text-sm text-slate-600">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-slate-700">This is the first visit with you.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {rows.map((v) => (
            <li key={v.reference}>
              <Link href={`/doctor/appointments/${v.reference}`} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm hover:text-brand-blue">
                <span>
                  <strong className="text-brand-navy">{dateShort(v.starts_at)}</strong> <span className="text-slate-600">{time(v.starts_at)} · {modeLabel(v.mode)}</span>
                </span>
                <StatusPill status={v.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
