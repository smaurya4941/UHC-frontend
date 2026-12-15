"use client";

import { useState } from "react";
import { AppointmentList } from "./AppointmentList";
import { AppointmentRows, RescheduleRows } from "./AppointmentRows";
import { errorText, useQuery } from "./api";
import type { Appointment, RescheduleRequest } from "./types";
import { EmptyState, ErrorBlock, LoadingBlock, PageHeading, Tabs } from "./ui";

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
      <AppointmentList audience="doctor" base={BASE} as="doctor" perPage={20} quick={["check_in", "start", "complete", "no_show"]} />
    </>
  );
}
