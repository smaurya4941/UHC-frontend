"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { ErrorBlock, LoadingBlock, PageHeading, SectionCard } from "@/features/appointments/ui";
import { errorText, useQuery } from "@/features/rentals/api";
import type { Overview } from "./types";

function Stat({ href, value, label, urgent }: { href: string; value: number; label: string; urgent?: boolean }) {
  return (
    <li>
      <Link href={href} className={`block rounded-md p-4 ring-1 ring-inset hover:ring-brand-blue ${urgent && value > 0 ? "bg-amber-50 ring-amber-200" : "bg-surface ring-slate-200"}`}>
        <span className="block text-3xl font-bold text-brand-navy">{value}</span>
        <span className="text-sm text-slate-700">{label}</span>
      </Link>
    </li>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <SectionCard title={title}>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">{children}</ul>
    </SectionCard>
  );
}

export function AdminOverview() {
  const q = useQuery<{ data: Overview }>("/admin/overview", { pollMs: 120_000 });
  const o = q.data?.data;
  return (
    <div className="space-y-6">
      <PageHeading
        title="Admin overview"
        subtitle="What needs attention today."
        action={
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/admin/doctors/new">Onboard doctor</ButtonLink>
            <ButtonLink href="/admin/book" variant="secondary">Book for a patient</ButtonLink>
          </div>
        }
      />
      {q.error ? <ErrorBlock message={errorText(q.error)} onRetry={q.reload} /> : !o ? <LoadingBlock label="Loading overview…" /> : (
        <>
          <Group title="Consult a Doctor">
            <Stat href="/admin/appointments" value={o.consult.today_total} label="Appointments today" />
            <Stat href="/admin/appointments" value={o.consult.pending_confirmation} label="Waiting for a doctor to confirm" urgent />
            <Stat href="/admin/appointments" value={o.consult.reschedule_requests_open} label="Reschedule requests open" urgent />
            <Stat href="/admin/verification" value={o.consult.doctors_awaiting_review} label="Doctors awaiting review" urgent />
          </Group>
          <Group title="Rent a Clinic">
            <Stat href="/admin/enquiries?status=new" value={o.rentals.new_enquiries} label="New enquiries" urgent />
            <Stat href="/admin/enquiries?follow_up=due" value={o.rentals.follow_ups_due} label="Follow-ups due" urgent />
            <Stat href="/admin/reservations" value={o.rentals.active_holds} label="Active holds" />
            <Stat href="/admin/allocations" value={o.rentals.tenancies_ending_30_days} label="Tenancies ending in 30 days" urgent />
          </Group>
          <Group title="Platform">
            <Stat href="/admin/doctors" value={o.consult.doctors_published} label="Doctors on the public site" />
            <Stat href="/admin/patients" value={o.people.patients} label="Patients" />
            <Stat href="/admin/staff" value={o.people.staff} label="Admin and reception staff" />
            <Stat href="/admin/testimonials" value={o.content.testimonials_published} label="Published testimonials" />
          </Group>
          <p className="text-sm text-slate-500">Counts refresh every two minutes. <button type="button" onClick={q.reload} className="font-semibold text-brand-blue hover:underline">Refresh now</button></p>
        </>
      )}
    </div>
  );
}
