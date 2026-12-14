"use client";

import { useState } from "react";
import { AppointmentRows } from "./AppointmentRows";
import { errorText, useQuery } from "./api";
import { addDays, ymd } from "./format";
import type { Appointment, Mode } from "./types";
import { STATUS } from "./format";
import type { Audience } from "./format";
import { EmptyState, ErrorBlock, LoadingBlock, Pager } from "./ui";

type Meta = { page: number; per_page: number; total: number };
export type ListFilters = { from?: string; to?: string; status?: string; mode?: string; q?: string };

const field = "min-h-11 rounded-md border border-slate-400 bg-white px-3 text-base text-brand-navy focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/30";

/** Server-paged appointment list with date, status and mode filters (UI-DOC-002, UI-REC-002, UI-ADM-008). */
export function AppointmentList({
  audience,
  base,
  as,
  perPage,
  search,
  initialFrom,
  initialTo,
  quick,
  emptyImage = "/home/clinic-lobby.webp",
}: {
  audience: Audience;
  base: string;
  as: "doctor" | "staff";
  perPage: number;
  search?: boolean;
  /** Default range (IST days). Pass "" for no date limit. */
  initialFrom?: string;
  initialTo?: string;
  quick?: string[];
  emptyImage?: string;
}) {
  const [today] = useState(() => ymd(Date.now()));
  const [filters, setFilters] = useState<ListFilters>({ from: initialFrom ?? today, to: initialTo ?? addDays(today, 7) });
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(1);

  const params = new URLSearchParams({ as, page: String(page), per_page: String(perPage) });
  for (const [k, v] of Object.entries(filters)) if (v) params.set(k, v);
  const query = useQuery<{ data: Appointment[]; meta: Meta }>(`/appointments?${params}`, { pollMs: 60_000 });

  const set = (patch: Partial<ListFilters>) => {
    setFilters((f) => ({ ...f, ...patch }));
    setPage(1);
  };
  const termOk = term.trim().length === 0 || term.trim().length >= 3;

  return (
    <div className="space-y-4">
      <form
        className="flex flex-wrap items-end gap-3 rounded-lg bg-white p-4 ring-1 ring-slate-200/70"
        onSubmit={(e) => {
          e.preventDefault();
          if (termOk) set({ q: term.trim() });
        }}
      >
        {search && (
          <label className="flex min-w-56 flex-1 flex-col gap-1 text-sm font-semibold text-brand-navy">
            Search
            <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Reference, patient name or phone" className={field} />
            {!termOk && <span className="text-xs font-normal text-red-700">Type at least 3 characters.</span>}
          </label>
        )}
        <label className="flex flex-col gap-1 text-sm font-semibold text-brand-navy">
          From
          <input type="date" value={filters.from ?? ""} onChange={(e) => set({ from: e.target.value })} className={field} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold text-brand-navy">
          To
          <input type="date" value={filters.to ?? ""} min={filters.from} onChange={(e) => set({ to: e.target.value })} className={field} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold text-brand-navy">
          Status
          <select value={filters.status ?? ""} onChange={(e) => set({ status: e.target.value })} className={field}>
            <option value="">All</option>
            {Object.entries(STATUS).map(([key, s]) => (
              <option key={key} value={key}>{s.label}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold text-brand-navy">
          Mode
          <select value={filters.mode ?? ""} onChange={(e) => set({ mode: e.target.value as Mode | "" })} className={field}>
            <option value="">Both</option>
            <option value="online">Online</option>
            <option value="in_clinic">In-clinic</option>
          </select>
        </label>
        {search && <button type="submit" className="min-h-11 rounded-md bg-brand-navy px-5 font-semibold text-white hover:bg-brand-blue">Search</button>}
        <button
          type="button"
          onClick={() => {
            setTerm("");
            setFilters({ from: "", to: "" });
            setPage(1);
          }}
          className="min-h-11 rounded-md px-3 text-sm font-semibold text-brand-blue hover:underline"
        >
          Show all dates
        </button>
      </form>

      {query.error ? (
        <ErrorBlock message={errorText(query.error, "Appointments could not be loaded.")} onRetry={query.reload} />
      ) : !query.data ? (
        <LoadingBlock label="Loading appointments…" />
      ) : query.data.data.length === 0 ? (
        <EmptyState image={emptyImage} alt="The UHC clinic lobby" title="No appointments match these filters">
          Widen the dates or clear the status filter to see more.
        </EmptyState>
      ) : (
        <>
          <AppointmentRows rows={query.data.data} audience={audience} base={base} onChanged={query.reload} quick={quick} />
          <Pager page={page} perPage={perPage} total={query.data.meta.total} onPage={setPage} />
        </>
      )}
    </div>
  );
}
