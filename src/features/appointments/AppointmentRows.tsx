"use client";

import Link from "next/link";
import { RescheduleActions, AppointmentActions } from "./actions";
import { useClock } from "./api";
import { dateShort, dayLabel, range, until, type Audience } from "./format";
import type { Appointment, RescheduleRequest } from "./types";
import { AttendancePill, DoctorPhoto, MissingLinkPill, ModePill, PaymentPill, PersonAvatar, StatusPill } from "./ui";

type Props = {
  rows: Appointment[];
  audience: Audience;
  base: string;
  onChanged: () => void;
  /** Quick actions shown on each row (compact buttons). Omit for a plain "View" link only. */
  quick?: string[];
};

function Who({ a, audience }: { a: Appointment; audience: Audience }) {
  const showDoctor = audience === "patient";
  return (
    <span className="flex items-center gap-3">
      {showDoctor ? <DoctorPhoto slug={a.doctor.slug} name={a.doctor.name} size="sm" /> : <PersonAvatar name={a.patient.name} size="sm" />}
      <span className="min-w-0">
        <strong className="block truncate text-brand-navy">{showDoctor ? a.doctor.name : a.patient.name}</strong>
        <span className="block truncate text-sm text-slate-600">
          {audience === "staff" ? `${a.doctor.name}${a.patient.phone ? ` · ${a.patient.phone}` : ""}` : audience === "doctor" && a.patient.assisted ? "Booked by reception" : ""}
        </span>
      </span>
    </span>
  );
}

function When({ a, now }: { a: Appointment; now: number | null }) {
  return (
    <>
      <strong className="block whitespace-nowrap text-brand-navy">{dayLabel(a.starts_at, now)}</strong>
      <span className="whitespace-nowrap text-sm text-slate-600">{range(a.starts_at, a.ends_at).replace(" IST", "")}</span>
    </>
  );
}

/** Table on desktop, cards on mobile. Used by every appointment list in every portal. */
export function AppointmentRows({ rows, audience, base, onChanged, quick }: Props) {
  const now = useClock(60_000);
  const href = (a: Appointment) => `${base}/appointments/${a.reference}`;
  const actions = (a: Appointment) =>
    quick ? <AppointmentActions appointment={a} audience={audience} base={base} onChanged={onChanged} compact only={quick} /> : null;
  const chip = (a: Appointment) =>
    a.pending_reschedule ? <span className="inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-900 ring-1 ring-amber-200 ring-inset">Change requested</span> : null;

  return (
    <>
      <div className="hidden overflow-x-auto rounded-lg bg-white ring-1 ring-slate-200/70 md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-sm text-slate-600">
            <tr>
              <th scope="col" className="px-5 py-3 font-semibold">Date and time</th>
              <th scope="col" className="px-5 py-3 font-semibold">{audience === "patient" ? "Doctor" : audience === "doctor" ? "Patient" : "Patient and doctor"}</th>
              <th scope="col" className="px-5 py-3 font-semibold">Mode</th>
              <th scope="col" className="px-5 py-3 font-semibold">Status</th>
              <th scope="col" className="px-5 py-3 font-semibold">Reference</th>
              <th scope="col" className="px-5 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((a) => (
              <tr key={a.reference} className="align-middle hover:bg-slate-50/70">
                <td className="px-5 py-4"><When a={a} now={now} /></td>
                <td className="max-w-64 px-5 py-4"><Who a={a} audience={audience} /></td>
                <td className="px-5 py-4"><ModePill mode={a.mode} /></td>
                <td className="px-5 py-4">
                  <span className="flex flex-col items-start gap-1">
                    <StatusPill status={a.status} />
                    <PaymentPill appointment={a} />
                    {audience !== "patient" && <MissingLinkPill appointment={a} />}
                    {audience !== "patient" && <AttendancePill appointment={a} />}
                    {chip(a)}
                    {a.status === "pending_confirmation" && a.expires_at && now !== null && <span className="text-xs text-amber-800">Expires in {until(a.expires_at, now)}</span>}
                  </span>
                </td>
                <td className="px-5 py-4 font-mono text-xs text-slate-600">{a.reference}</td>
                <td className="px-5 py-4">
                  <span className="flex flex-wrap items-center justify-end gap-2">
                    {actions(a)}
                    <Link href={href(a)} className="inline-flex min-h-9 items-center rounded-md px-3 font-semibold text-brand-blue hover:bg-blue-50">View</Link>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 md:hidden">
        {rows.map((a) => (
          <li key={a.reference} className="rounded-lg bg-white p-4 ring-1 ring-slate-200/70">
            <Link href={href(a)} className="block">
              <span className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-slate-600">{a.reference}</span>
                <StatusPill status={a.status} />
              </span>
              <span className="mt-3 block"><Who a={a} audience={audience} /></span>
              <span className="mt-3 flex items-center justify-between gap-2">
                <span><When a={a} now={now} /></span>
                <ModePill mode={a.mode} />
              </span>
            </Link>
            <div className="mt-2 flex flex-wrap gap-2">
              <PaymentPill appointment={a} />
              {audience !== "patient" && <MissingLinkPill appointment={a} />}
              {audience !== "patient" && <AttendancePill appointment={a} />}
              {chip(a)}
            </div>
            {a.status === "pending_confirmation" && a.expires_at && now !== null && <p className="mt-2 text-xs text-amber-800">Expires in {until(a.expires_at, now)}</p>}
            {quick && <div className="mt-3 border-t border-slate-100 pt-3">{actions(a)}</div>}
          </li>
        ))}
      </ul>
    </>
  );
}

/** Pending change requests: current time → requested time, with approve / decline (doctor and staff). */
export function RescheduleRows({ rows, base, onChanged }: { rows: RescheduleRequest[]; base: string; onChanged: () => void }) {
  const now = useClock(30_000);
  return (
    <ul className="divide-y divide-slate-100 overflow-hidden rounded-lg bg-white ring-1 ring-slate-200/70">
      {rows.map((r) => {
        const a = r.appointment;
        const expired = now !== null && new Date(r.expires_at).getTime() <= now;
        return (
          <li key={r.id} className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center">
            <span className="flex min-w-0 flex-1 items-center gap-3">
              <PersonAvatar name={a.patient.name} size="md" />
              <span className="min-w-0">
                <Link href={`${base}/appointments/${a.reference}`} className="block truncate font-bold text-brand-navy hover:text-brand-blue">{a.patient.name}</Link>
                <span className="block text-sm text-slate-600">
                  <span className="font-mono text-xs">{a.reference}</span> · {a.doctor.name}
                </span>
              </span>
            </span>
            <span className="text-sm">
              <span className="block text-slate-600">Now: {dateShort(a.starts_at)}, {range(a.starts_at, a.ends_at).replace(" IST", "")}</span>
              <span className="block font-semibold text-brand-navy">Wants: {dateShort(r.target_starts_at)}, {range(r.target_starts_at, r.target_ends_at).replace(" IST", "")}</span>
              {r.reason && <span className="block text-slate-600">“{r.reason}”</span>}
            </span>
            <span className="flex flex-col items-start gap-2 lg:items-end">
              {expired ? <span className="text-sm font-semibold text-slate-600">Expired</span> : <>
                {now !== null && <span className="text-xs font-semibold text-amber-800">Expires in {until(r.expires_at, now)}</span>}
                <RescheduleActions request={r} onChanged={onChanged} compact />
              </>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
