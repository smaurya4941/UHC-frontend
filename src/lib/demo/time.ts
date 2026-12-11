/**
 * Date helpers for the demo UI. All scheduling is shown in India Standard Time (Asia/Kolkata),
 * whatever the viewer's browser time zone (same rule as the real backend).
 */
import type { DemoDoctor, Mode } from "./data";

const TZ = "Asia/Kolkata";

/** "YYYY-MM-DD", ISO weekday (1 = Mon) and minutes since midnight, all in IST. */
export function istParts(epochMs: number) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(epochMs));
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  const ymd = `${get("year")}-${get("month")}-${get("day")}`;
  return { ymd, weekday: isoWeekday(ymd), minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

/** Noon UTC of a civil date: safe anchor for day arithmetic. */
const anchor = (ymd: string) => new Date(`${ymd}T12:00:00Z`);

export function addDays(ymd: string, days: number) {
  const d = anchor(ymd);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function isoWeekday(ymd: string) {
  const day = anchor(ymd).getUTCDay();
  return day === 0 ? 7 : day;
}

export function formatDay(ymd: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) {
  return new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", ...opts }).format(anchor(ymd));
}

export function formatTime(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
export const fromMinutes = (mins: number) => `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;

/** Deterministic pseudo-random 0..1 from a string (so "taken" slots look realistic but stable). */
function hash01(input: string) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000;
}

export type DemoSlot = { time: string; end: string; taken: boolean };

/** Minimum lead time before a slot can be requested (backend setting booking.min_lead_minutes). */
export const MIN_LEAD_MINUTES = 60;
/** Booking window in days, including today (backend setting booking.advance_days). */
export const ADVANCE_DAYS = 30;

/**
 * Slots for one doctor, date and mode: split each weekly interval into service-length slots,
 * drop slots inside the lead time, and mark some as already requested by other patients.
 */
export function demoSlots(doctor: DemoDoctor, ymd: string, mode: Mode, nowMs: number): DemoSlot[] {
  const service = doctor.services.find((s) => s.mode === mode);
  if (!service) return [];
  const now = istParts(nowMs);
  const weekday = isoWeekday(ymd);
  const earliest = ymd === now.ymd ? now.minutes + MIN_LEAD_MINUTES : ymd < now.ymd ? Infinity : 0;
  const slots: DemoSlot[] = [];
  for (const block of doctor.schedule) {
    if (!block.weekdays.includes(weekday) || !block.modes.includes(mode)) continue;
    for (let t = toMinutes(block.start); t + service.duration_minutes <= toMinutes(block.end); t += service.duration_minutes) {
      if (t < earliest) continue;
      const time = fromMinutes(t);
      slots.push({ time, end: fromMinutes(t + service.duration_minutes), taken: hash01(doctor.slug + ymd + time) < 0.28 });
    }
  }
  return slots.sort((a, b) => a.time.localeCompare(b.time));
}

/** First date with a free slot, optionally limited to a consultation mode. */
export function nextAvailable(doctor: DemoDoctor, nowMs: number, mode?: Mode) {
  const today = istParts(nowMs).ymd;
  const services = mode ? doctor.services.filter((service) => service.mode === mode) : doctor.services;
  for (let i = 0; i < 14; i++) {
    const ymd = addDays(today, i);
    for (const s of services) {
      const free = demoSlots(doctor, ymd, s.mode, nowMs).find((x) => !x.taken);
      if (free) return { ymd, time: free.time, mode: s.mode, isToday: i === 0, isTomorrow: i === 1 };
    }
  }
  return null;
}
