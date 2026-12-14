"use client";

import Link from "next/link";
import { ErrorBlock, LoadingBlock, PageHeading, SectionCard } from "@/features/appointments/ui";
import { dateOnly, dateTime, errorText, useQuery } from "./api";
import type { Enquiry, Occupancy, Page, Reservation } from "./types";
import { StatusPill, statusLabel } from "./ui";

export function RentalOverview() {
  const occ = useQuery<{ data: Occupancy }>("/admin/clinics/occupancy", { pollMs: 120_000 });
  const due = useQuery<Page<Enquiry>>("/admin/enquiries?follow_up=due&per_page=5", { pollMs: 120_000 });
  const fresh = useQuery<Page<Enquiry>>("/admin/enquiries?status=new&per_page=5", { pollMs: 120_000 });
  const holds = useQuery<Page<Reservation>>("/admin/reservations?status=active&per_page=5", { pollMs: 120_000 });
  return (
    <div className="space-y-6">
      <PageHeading title="Rent a Clinic" subtitle="Occupancy and the work waiting for you." />
      {occ.error ? <ErrorBlock message={errorText(occ.error)} onRetry={occ.reload} /> : !occ.data ? <LoadingBlock label="Loading occupancy…" /> : (
        <SectionCard title={`Occupancy on ${dateOnly(occ.data.data.date)}`}>
          <div className="flex flex-wrap items-end gap-8">
            <div><p className="text-5xl font-bold text-brand-navy">{occ.data.data.occupancy_rate_percent}%</p><p className="text-sm text-slate-600">{occ.data.data.clinics_with_tenancy} of {occ.data.data.total_clinics} clinics have a tenant</p></div>
            <ul className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-5">
              {Object.entries(occ.data.data.by_status).map(([k, v]) => <li key={k} className="rounded-md bg-surface p-3"><p className="text-2xl font-bold text-brand-navy">{v}</p><p className="text-xs text-slate-600">{statusLabel(k)}</p></li>)}
            </ul>
          </div>
          <p className="mt-4 text-sm text-slate-600">Occupancy = clinics with an effective tenancy today ÷ all managed clinics. Holds, maintenance and unpublished clinics do not count as occupied.</p>
        </SectionCard>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <EnquiryList title="Follow-ups due" q={due} empty="Nothing is due." />
        <EnquiryList title="New enquiries" q={fresh} empty="No new enquiries." />
      </div>
      <SectionCard title="Active holds">
        {holds.error ? <ErrorBlock message={errorText(holds.error)} onRetry={holds.reload} /> : !holds.data ? <LoadingBlock label="Loading…" /> : holds.data.data.length === 0 ? <p className="text-sm text-slate-600">No active holds.</p> : (
          <ul className="space-y-2 text-sm">{holds.data.data.map((r) => <li key={r.id}><strong>{r.clinic?.title}</strong> for {r.enquiry?.name}, expires {dateTime(r.expires_at)}</li>)}</ul>
        )}
        <Link href="/admin/reservations" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-brand-blue hover:underline">All holds</Link>
      </SectionCard>
    </div>
  );
}

function EnquiryList({ title, q, empty }: { title: string; q: ReturnType<typeof useQuery<Page<Enquiry>>>; empty: string }) {
  return (
    <SectionCard title={title}>
      {q.error ? <ErrorBlock message={errorText(q.error)} onRetry={q.reload} /> : !q.data ? <LoadingBlock label="Loading…" /> : q.data.data.length === 0 ? <p className="text-sm text-slate-600">{empty}</p> : (
        <ul className="divide-y divide-slate-100">
          {q.data.data.map((e) => <li key={e.id} className="flex items-center justify-between gap-3 py-2 text-sm"><Link href={`/admin/enquiries/${e.id}`} className="font-semibold text-brand-blue hover:underline">{e.name}</Link><span className="flex items-center gap-2"><StatusPill status={e.status} /><span className="text-xs text-slate-500">{e.next_follow_up_at ? dateTime(e.next_follow_up_at) : dateTime(e.created_at)}</span></span></li>)}
        </ul>
      )}
      <Link href="/admin/enquiries" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-brand-blue hover:underline">All enquiries</Link>
    </SectionCard>
  );
}
