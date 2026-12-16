"use client";

import { Fragment, useState } from "react";
import { EmptyState, ErrorBlock, LoadingBlock, PageHeading } from "@/features/appointments/ui";
import { dateTime, errorText, useQuery } from "@/features/rentals/api";
import type { Page } from "@/features/rentals/types";
import { DataTable, inputClass, Labelled, Pager } from "@/features/rentals/ui";
import type { AuditRow } from "./types";

/** "App\\Models\\User" → "User". */
const shortType = (t: string) => t.split("\\").pop() ?? t;

type Facets = { data: { actions: string[]; entity_types: string[] } };

function Json({ label, value }: { label: string; value: Record<string, unknown> | null }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-xs font-semibold tracking-wide text-slate-600 uppercase">{label}</p>
      <pre className="mt-1 max-h-60 overflow-auto rounded-md bg-surface p-3 text-xs whitespace-pre-wrap text-slate-800">{JSON.stringify(value, null, 2)}</pre>
    </div>
  );
}

export function AuditAdmin() {
  const [action, setAction] = useState("");
  const [entity, setEntity] = useState("");
  const [actor, setActor] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<string | null>(null);
  const facets = useQuery<Facets>("/admin/audit-logs/facets");
  const p = new URLSearchParams({ page: String(page), per_page: "25" });
  if (action) p.set("action", action);
  if (entity) p.set("entity_type", entity);
  if (actor.trim()) p.set("actor", actor.trim());
  if (from) p.set("from", from);
  if (to) p.set("to", to);
  const list = useQuery<Page<AuditRow>>(to && from && to < from ? null : `/admin/audit-logs?${p}`);
  const reset = <T,>(set: (v: T) => void) => (v: T) => { set(v); setPage(1); setOpen(null); };
  return (
    <div className="space-y-6">
      <PageHeading title="Audit log" subtitle="Who changed what, newest first. Entries are append-only and cannot be edited." />
      <div className="flex flex-wrap items-end gap-3">
        <Labelled label="Action"><select value={action} onChange={(e) => reset(setAction)(e.target.value)} className={inputClass}><option value="">All actions</option>{facets.data?.data.actions.map((a) => <option key={a} value={a}>{a}</option>)}</select></Labelled>
        <Labelled label="Record type"><select value={entity} onChange={(e) => reset(setEntity)(e.target.value)} className={inputClass}><option value="">All types</option>{facets.data?.data.entity_types.map((a) => <option key={a} value={a}>{shortType(a)}</option>)}</select></Labelled>
        <Labelled label="Person" className="min-w-48"><input value={actor} onChange={(e) => reset(setActor)(e.target.value)} placeholder="Name or email" className={inputClass} /></Labelled>
        <Labelled label="From"><input type="date" value={from} onChange={(e) => reset(setFrom)(e.target.value)} className={inputClass} /></Labelled>
        <Labelled label="To" error={to && from && to < from ? "Must not be before the start date." : undefined}><input type="date" value={to} min={from || undefined} onChange={(e) => reset(setTo)(e.target.value)} className={inputClass} /></Labelled>
      </div>
      {list.error ? <ErrorBlock message={errorText(list.error)} onRetry={list.reload} /> : !list.data ? <LoadingBlock label="Loading audit log…" /> : list.data.data.length === 0 ? (
        <EmptyState image="/clinics/waiting-lounge.webp" alt="The clinic waiting lounge" title="No matching entries" />
      ) : (
        <>
          <DataTable caption="Audit log" head={["When", "Action", "Record", "By", ""]}>
            {list.data.data.map((r) => (
              <Fragment key={r.id}>
                <tr>
                  <td className="px-4 py-3 whitespace-nowrap">{dateTime(r.created_at)}</td>
                  <td className="px-4 py-3 font-mono text-xs">{r.action}</td>
                  <td className="px-4 py-3">{r.entity_type ? `${shortType(r.entity_type)} #${r.entity_id}` : "–"}</td>
                  <td className="px-4 py-3">{r.actor ? <>{r.actor.name}<div className="text-xs text-slate-500">{r.actor.email}</div></> : <span className="text-slate-500">System</span>}</td>
                  <td className="px-4 py-3 text-right"><button type="button" aria-expanded={open === r.id} onClick={() => setOpen(open === r.id ? null : r.id)} className="min-h-11 px-2 text-sm font-semibold text-brand-blue hover:underline">{open === r.id ? "Hide" : "Details"}</button></td>
                </tr>
                {open === r.id && (
                  <tr><td colSpan={5} className="space-y-3 bg-slate-50 px-4 py-4">
                    {r.reason && <p className="text-sm"><strong>Reason:</strong> {r.reason}</p>}
                    <div className="grid gap-3 md:grid-cols-2"><Json label="Before" value={r.before} /><Json label="After" value={r.after} /></div>
                    <p className="text-xs text-slate-500">Request {r.request_id ?? "–"} · IP {r.ip_address ?? "–"}</p>
                  </td></tr>
                )}
              </Fragment>
            ))}
          </DataTable>
          <Pager meta={list.data.meta} onPage={(n) => { setPage(n); setOpen(null); }} />
        </>
      )}
    </div>
  );
}
