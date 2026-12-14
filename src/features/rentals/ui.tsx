"use client";

import { useCallback, useState, type ReactNode } from "react";
import { Spinner } from "@/components/ui/Spinner";
import type { Tone } from "@/features/appointments/format";
import { Pill } from "@/features/appointments/ui";
import { conflictsOf, describeConflicts, errorText } from "./api";
import type { Availability, EnquiryStatus, Page, VisitStatus } from "./types";

export const inputClass = "min-h-11 w-full rounded-md border border-slate-400 bg-white px-3 text-base text-brand-navy focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/30";
export const textareaClass = "block w-full rounded-md border border-slate-400 bg-white px-3 py-2 text-base text-brand-navy focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/30";

/** Label + any control, for the fields the shared Field component does not cover (date, textarea, select with long options). */
export function Labelled({ label, hint, error, children, className = "" }: { label: string; hint?: ReactNode; error?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block text-sm font-medium text-slate-800 ${className}`}>
      <span className="mb-1 block">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-sm font-normal text-slate-500">{hint}</span>}
      {error && <span className="mt-1 block text-sm font-normal text-red-700">{error}</span>}
    </label>
  );
}

const TONES: Record<string, Tone> = {
  available: "green", reserved: "amber", occupied: "slate", maintenance: "red", inactive: "slate", unknown: "slate",
  active: "green", scheduled: "blue", ended: "slate", terminated: "red", cancelled: "slate", converted: "teal", released: "slate", expired: "slate",
  new: "blue", contacted: "teal", visit_scheduled: "blue", under_discussion: "amber", accepted: "green", rejected: "red", withdrawn: "slate",
  requested: "amber", completed: "green", no_show: "red",
};
const LABELS: Record<string, string> = {
  available: "Available", reserved: "Reserved", occupied: "Occupied", maintenance: "Under maintenance", inactive: "Inactive", unknown: "Ask us",
  visit_scheduled: "Visit scheduled", under_discussion: "Under discussion", no_show: "No-show",
};
export const statusLabel = (s: string) => LABELS[s] ?? s.charAt(0).toUpperCase() + s.slice(1);

export function StatusPill({ status }: { status: string }) {
  return <Pill tone={TONES[status] ?? "slate"}>{statusLabel(status)}</Pill>;
}

export const ENQUIRY_STATUSES: EnquiryStatus[] = ["new", "contacted", "visit_scheduled", "under_discussion", "accepted", "rejected", "withdrawn"];
export const VISIT_STATUSES: VisitStatus[] = ["requested", "scheduled", "completed", "cancelled", "no_show"];

export function availabilityText(a: Availability | null | undefined, dateOnly: (d: string) => string) {
  if (!a) return "";
  return a.status === "occupied" && a.available_from ? `Occupied, free from ${dateOnly(a.available_from)}` : statusLabel(a.status);
}

/** Error message plus, when the API says what blocks the clinic, one plain line per blocker. */
export function ErrorPanel({ error }: { error: unknown }) {
  if (!error) return null;
  const lines = describeConflicts(conflictsOf(error));
  return (
    <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900">
      <p className="font-semibold">{errorText(error)}</p>
      {lines.length > 0 && (
        <ul className="mt-1 list-disc space-y-0.5 pl-5">
          {lines.map((l, i) => <li key={i}>{l}</li>)}
        </ul>
      )}
    </div>
  );
}

export function ConflictNotice({ title, conflicts }: { title: string; conflicts: import("./types").Conflict[] }) {
  if (conflicts.length === 0) return null;
  return (
    <div role="status" className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950">
      <p className="font-semibold">{title}</p>
      <ul className="mt-1 list-disc space-y-0.5 pl-5">
        {describeConflicts(conflicts).map((l, i) => <li key={i}>{l}</li>)}
      </ul>
    </div>
  );
}

/** Runs one async action with busy + error state, so a double click cannot send it twice. */
export function useRun() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const run = useCallback(async <T,>(fn: () => Promise<T>): Promise<T | undefined> => {
    if (busy) return undefined;
    setBusy(true);
    setError(null);
    try {
      return await fn();
    } catch (e) {
      setError(e);
      return undefined;
    } finally {
      setBusy(false);
    }
  }, [busy]);
  return { busy, error, setError, run };
}

export function SubmitButton({ busy, children, variant = "primary" }: { busy: boolean; children: ReactNode; variant?: "primary" | "danger" }) {
  return (
    <button type="submit" disabled={busy} aria-busy={busy} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-5 text-sm font-semibold text-white disabled:opacity-60 ${variant === "danger" ? "bg-red-700 hover:bg-red-800" : "bg-brand-blue hover:bg-brand-blue-dark"}`}>
      {busy && <Spinner className="h-4 w-4" />}
      {children}
    </button>
  );
}

export function SecondaryButton({ onClick, children, disabled, type = "button" }: { onClick?: () => void; children: ReactNode; disabled?: boolean; type?: "button" | "submit" }) {
  return (
    <button type={type} onClick={onClick} disabled={disabled} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-brand-navy hover:border-brand-blue disabled:opacity-60">
      {children}
    </button>
  );
}

export function Pager({ meta, onPage }: { meta: Page<unknown>["meta"]; onPage: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(meta.total / meta.per_page));
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-4 flex items-center justify-between gap-3 text-sm">
      <SecondaryButton disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>Previous</SecondaryButton>
      <span className="text-slate-600" aria-live="polite">Page {meta.page} of {pages} · {meta.total} in total</span>
      <SecondaryButton disabled={meta.page >= pages} onClick={() => onPage(meta.page + 1)}>Next</SecondaryButton>
    </nav>
  );
}

/** Simple responsive table wrapper. */
export function DataTable({ caption, head, children }: { caption: string; head: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-lg bg-white ring-1 ring-slate-200/70">
      <table className="min-w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b border-slate-200 bg-surface text-xs font-semibold tracking-wide text-slate-600 uppercase">
          <tr>{head.map((h) => <th key={h} scope="col" className="px-4 py-3">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-800">{children}</tbody>
      </table>
    </div>
  );
}
