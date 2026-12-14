"use client";

import { api, API_BASE, ApiError } from "@/lib/api";
import { addDays } from "@/features/appointments/format";
import type { Conflict } from "./types";

export { errorText, newKey, useQuery, useSiteInfo, post } from "@/features/appointments/api";

type Envelope<T, M = Record<string, unknown>> = { data: T; meta?: M };

/** POST/PUT/PATCH/DELETE under /api/v1. Pass `key` only for calls the API requires an Idempotency-Key for. */
export async function send<T = unknown, M = Record<string, unknown>>(method: "POST" | "PUT" | "PATCH" | "DELETE", path: string, body?: unknown, key?: string): Promise<Envelope<T, M>> {
  const res = await api<Envelope<T, M> | undefined>(`${API_BASE}${path}`, {
    method,
    body: body ?? (method === "DELETE" ? undefined : {}),
    headers: key ? { "Idempotency-Key": key } : undefined,
  });
  return (res ?? { data: undefined as T }) as Envelope<T, M>;
}

export function upload<T>(path: string, form: FormData): Promise<Envelope<T>> {
  return api<Envelope<T>>(`${API_BASE}${path}`, { method: "POST", body: form });
}

/** Indian rupees from integer paise. Zero is "₹0" (a deposit can be nil), not "Free". */
export const rupees = (minor: number | null | undefined) =>
  minor === null || minor === undefined ? "–" : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(minor / 100);

/** "25000" or "25,000.50" typed by a person → paise, or null when it is not a valid amount. */
export function toPaise(input: string): number | null {
  const clean = input.replace(/[,\s₹]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  return Math.round(Number(clean) * 100);
}

export const fromPaise = (minor: number | null | undefined) => (minor === null || minor === undefined ? "" : String(minor / 100));

const DAY = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });
const DATETIME = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true });

/** "01 Jan 2027" from a YYYY-MM-DD rental date. */
export const dateOnly = (day: string | null | undefined) => (day ? DAY.format(new Date(`${day}T12:00:00+05:30`)) : "–");
export const dateTime = (iso: string | null | undefined) => (iso ? `${DATETIME.format(new Date(iso))} IST` : "–");

/** Rental periods are stored [start, end): the end is the first free day. People think in "last day", so show end - 1. */
export const lastDay = (exclusiveEnd: string) => addDays(exclusiveEnd, -1);
export const exclusiveEnd = (inclusiveLastDay: string) => addDays(inclusiveLastDay, 1);
export const period = (start: string, exclusive: string) => `${dateOnly(start)} to ${dateOnly(lastDay(exclusive))}`;

/** A datetime-local value (browser local) → ISO instant. The business runs on IST, so read the field as IST. */
export const istToIso = (local: string) => new Date(`${local}:00+05:30`).toISOString();
export const isoToIstLocal = (iso: string | null) => {
  if (!iso) return "";
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(iso));
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
};

/** Plain-language lines for what blocks a clinic. Never shows raw JSON; appointment references are staff-only data. */
export function describeConflicts(conflicts: Conflict[]): string[] {
  return conflicts.map((c) => {
    const span = c.starts_on && c.ends_on ? `${dateOnly(c.starts_on)} to ${dateOnly(lastDay(c.ends_on))}` : "";
    switch (c.type) {
      case "reservation": return `A hold on the clinic (${span}).`;
      case "allocation": return `A tenancy (${span}).`;
      case "block": return `Maintenance (${span}).`;
      case "appointment": return `A consultation appointment ${c.reference ?? ""} on ${dateTime(c.starts_at)}.`;
      case "clinic_status": return "The clinic or its building is not active.";
      default: return "Another commitment.";
    }
  });
}

/** Conflicts carried by a 409 error (`error.details.conflicts`), if any. */
export function conflictsOf(error: unknown): Conflict[] {
  if (error instanceof ApiError && Array.isArray(error.details.conflicts)) return error.details.conflicts as Conflict[];
  return [];
}

export const fieldErrors = (error: unknown): Record<string, string[]> => (error instanceof ApiError ? error.errors : {});
export const isStale = (error: unknown) => error instanceof ApiError && error.code === "STALE_RECORD";
