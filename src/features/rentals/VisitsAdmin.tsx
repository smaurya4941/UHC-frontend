"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState, ErrorBlock, LoadingBlock, PageHeading } from "@/features/appointments/ui";
import { dateTime, errorText, useQuery } from "./api";
import type { Page, Visit } from "./types";
import { DataTable, inputClass, Labelled, Pager, StatusPill, VISIT_STATUSES, statusLabel } from "./ui";

/** All physical visits. Scheduling and changes happen on the enquiry, where the applicant's context is. */
export function VisitsAdmin() {
  const [status, setStatus] = useState("scheduled");
  const [page, setPage] = useState(1);
  const list = useQuery<Page<Visit>>(`/admin/visits?page=${page}&per_page=20${status ? `&status=${status}` : ""}`, { pollMs: 60_000 });
  return (
    <div className="space-y-6">
      <PageHeading title="Visits" subtitle="Property tours for rental applicants, in India Standard Time." />
      <Labelled label="Status" className="max-w-xs"><select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={inputClass}><option value="">All</option>{VISIT_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}</select></Labelled>
      {list.error ? <ErrorBlock message={errorText(list.error)} onRetry={list.reload} /> : !list.data ? <LoadingBlock label="Loading visits…" /> : list.data.data.length === 0 ? (
        <EmptyState image="/clinics/waiting-lounge.webp" alt="The clinic waiting lounge" title="No visits here" />
      ) : (
        <>
          <DataTable caption="Visits" head={["When", "Applicant", "Clinic", "Status"]}>
            {list.data.data.map((v) => (
              <tr key={v.id}>
                <td className="px-4 py-3 font-semibold">{v.scheduled_at ? dateTime(v.scheduled_at) : v.requested_at ? `Asked: ${dateTime(v.requested_at)}` : "–"}</td>
                <td className="px-4 py-3">{v.enquiry ? <Link href={`/admin/enquiries/${v.enquiry_id}`} className="font-semibold text-brand-blue hover:underline">{v.enquiry.name}</Link> : "–"}<div className="text-xs text-slate-500">{v.enquiry?.phone}</div></td>
                <td className="px-4 py-3">{v.clinic ? v.clinic.title : "Any"}</td>
                <td className="px-4 py-3"><StatusPill status={v.status} /></td>
              </tr>
            ))}
          </DataTable>
          <Pager meta={list.data.meta} onPage={setPage} />
        </>
      )}
    </div>
  );
}
