"use client";

import Link from "next/link";
import { useState } from "react";
import { AppointmentList } from "./AppointmentList";
import { AppointmentRows, RescheduleRows } from "./AppointmentRows";
import { errorText, useQuery } from "./api";
import { addDays, ymd } from "./format";
import type { Appointment, RescheduleRequest } from "./types";
import { EmptyState, ErrorBlock, LoadingBlock, PageHeading, SectionCard, Tabs } from "./ui";

const BASE = "/doctor";

/** UI-DOC-001/002: requests waiting for the doctor, refreshed every 30 s so the expiry countdown stays honest. */
export function DoctorRequestsPage() {
  const [tab, setTab] = useState<"new" | "changes">("new");
  const bookings = useQuery<{ data: Appointment[]; meta: { total: number } }>("/appointments?as=doctor&status=pending_confirmation&per_page=50", { pollMs: 30_000 });
  const changes = useQuery<{ data: RescheduleRequest[]; meta: { total: number } }>("/reschedules?status=pending&per_page=50", { pollMs: 30_000 });
  const current = tab === "new" ? bookings : changes;

  return (
    <>
      <PageHeading title="Requests" subtitle="Confirm or decline within the time shown. Unanswered requests expire on their own." />
      <Tabs
        label="Request types"
        value={tab}
        onChange={setTab}
        tabs={[
          { key: "new", label: "New bookings", count: bookings.data?.meta.total },
          { key: "changes", label: "Change requests", count: changes.data?.meta.total },
        ]}
      />
      <div role="tabpanel" className="mt-6">
        {current.error ? (
          <ErrorBlock message={errorText(current.error, "Requests could not be loaded.")} onRetry={current.reload} />
        ) : !current.data ? (
          <LoadingBlock label="Loading requests…" />
        ) : current.data.data.length === 0 ? (
          <EmptyState image="/consult/clinic-doctor.webp" alt="A doctor at the clinic" title={tab === "new" ? "No bookings are waiting for you" : "No change requests are waiting for you"}>
            New requests appear here as patients send them.
          </EmptyState>
        ) : tab === "new" ? (
          <AppointmentRows rows={bookings.data!.data} audience="doctor" base={BASE} onChanged={() => { bookings.reload(); changes.reload(); }} quick={["confirm", "reject"]} />
        ) : (
          <RescheduleRows rows={changes.data!.data as RescheduleRequest[]} base={BASE} onChanged={() => { bookings.reload(); changes.reload(); }} />
        )}
      </div>
    </>
  );
}

export function DoctorAppointmentsPage() {
  return (
    <>
      <PageHeading title="Appointments" subtitle="Dates are India Standard Time (IST). Default view: today and the next 7 days." />
      <AppointmentList audience="doctor" base={BASE} as="doctor" perPage={20} quick={["start", "complete", "no_show"]} />
    </>
  );
}

/** Today's schedule on the doctor home page. */
export function DoctorToday() {
  const [today] = useState(() => ymd(Date.now()));
  const query = useQuery<{ data: Appointment[] }>(`/appointments?as=doctor&from=${today}&to=${addDays(today, 0)}&per_page=50`, { pollMs: 60_000 });
  const pending = useQuery<{ meta: { total: number } }>("/appointments?as=doctor&status=pending_confirmation&per_page=1", { pollMs: 60_000 });
  const rows = (query.data?.data ?? []).filter((a) => a.status === "confirmed" || a.status === "in_progress" || a.status === "completed");
  const waiting = pending.data?.meta.total ?? 0;

  return (
    <div className="space-y-4">
      {waiting > 0 && (
        <p className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-amber-950">
          {waiting} booking{waiting > 1 ? "s are" : " is"} waiting for your answer. <Link href="/doctor/requests" className="underline">Open requests</Link>
        </p>
      )}
      <SectionCard title="Today" action={<Link href="/doctor/appointments" className="text-sm font-semibold text-brand-blue hover:underline">All appointments</Link>}>
        {query.error ? (
          <ErrorBlock message={errorText(query.error, "Today's appointments could not be loaded.")} onRetry={query.reload} />
        ) : !query.data ? (
          <LoadingBlock />
        ) : rows.length === 0 ? (
          <p className="text-slate-700">No confirmed appointments today.</p>
        ) : (
          <AppointmentRows rows={rows} audience="doctor" base={BASE} onChanged={query.reload} quick={["start", "complete", "no_show"]} />
        )}
      </SectionCard>
    </div>
  );
}
