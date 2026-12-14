import type { AppointmentStatus, Mode, PaymentStatus } from "./types";

/** Every time on screen is India Standard Time, whatever the viewer's device says (FR-SCH, Phase 3 §IST). */
const ZONE = "Asia/Kolkata";

const fmt = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { timeZone: ZONE, ...options });
const ymdFormat = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit" });
const timeFormat = fmt({ hour: "numeric", minute: "2-digit", hour12: true });
const hourFormat = new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, hour: "2-digit", hourCycle: "h23" });

/** "2026-12-14" for the IST calendar day of an instant. */
export const ymd = (when: Date | string | number) => ymdFormat.format(new Date(when));

/** Midnight IST of a YYYY-MM-DD day, as an instant. */
export const dayStart = (day: string) => new Date(`${day}T00:00:00+05:30`);

export const addDays = (day: string, days: number) => ymd(new Date(dayStart(day).getTime() + days * 86_400_000 + 12 * 3_600_000));

export const time = (iso: string) => timeFormat.format(new Date(iso)).replace(/\s?(am|pm)/i, (_, p: string) => ` ${p.toLowerCase()}`);

/** IST hour 0–23, used to group slots into morning / afternoon / evening. */
export const hourOf = (iso: string) => Number(hourFormat.format(new Date(iso)));

export const dateShort = (when: string) => fmt({ weekday: "short", day: "numeric", month: "short" }).format(new Date(when));
export const dateLong = (when: string) => fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(when));
export const dayOf = (day: string, options: Intl.DateTimeFormatOptions) => fmt(options).format(dayStart(day));

/** "10:00 am – 10:20 am IST" */
export const range = (start: string, end: string) => `${time(start)} – ${time(end)} IST`;

/** "Today", "Tomorrow" or "Thu, 17 Dec". */
export function dayLabel(iso: string, now: number | null): string {
  if (now === null) return dateShort(iso);
  const today = ymd(now);
  const day = ymd(iso);
  if (day === today) return "Today";
  if (day === addDays(today, 1)) return "Tomorrow";
  return dateShort(iso);
}

/** "in 25 min", "in 2 h 5 m", "in 3 days", "now". */
export function until(target: string | number, now: number): string {
  const ms = new Date(target).getTime() - now;
  if (ms <= 0) return "now";
  const mins = Math.ceil(ms / 60_000);
  if (mins < 60) return `${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} h ${mins % 60} m`;
  const days = Math.round(hours / 24);
  return `${days} day${days > 1 ? "s" : ""}`;
}

export const fee = (minor: number) =>
  minor === 0 ? "Free" : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(minor / 100);

export const modeLabel = (mode: Mode) => (mode === "online" ? "Online" : "In-clinic");

export type Tone = "green" | "amber" | "blue" | "teal" | "slate" | "red";

/** Patient-facing wording. Never "booked" or "confirmed" for a request that is still pending (Phase 3 UI-PUB-006). */
export const STATUS: Record<AppointmentStatus, { label: string; tone: Tone }> = {
  pending_confirmation: { label: "Awaiting confirmation", tone: "amber" },
  confirmed: { label: "Confirmed", tone: "green" },
  in_progress: { label: "In consultation", tone: "teal" },
  completed: { label: "Completed", tone: "blue" },
  cancelled: { label: "Cancelled", tone: "slate" },
  rejected: { label: "Declined", tone: "slate" },
  expired: { label: "Expired", tone: "slate" },
  no_show: { label: "No-show", tone: "red" },
};

export const isActive = (status: AppointmentStatus) => status === "pending_confirmation" || status === "confirmed" || status === "in_progress";

/** Photo used on cards for each mode (stock photos in /public/consult; same set as the Consult page). */
export const MODE_PHOTO: Record<Mode, { src: string; alt: string }> = {
  online: { src: "/consult/online-doctor.webp", alt: "A doctor in a headset on a video consultation" },
  in_clinic: { src: "/consult/clinic-doctor.webp", alt: "A doctor talking with a patient across a desk" },
};

export type Audience = "patient" | "doctor" | "staff";

/**
 * Plain-language reason shown when an action is NOT available (the API's `blocked_reason` codes).
 * Returns null for codes the audience does not need to see.
 */
export function blockedText(action: string, code: string, ctx: { audience: Audience; phone?: string | null; cutoffHours?: number; maxReschedules?: number }): string | null {
  const phone = ctx.phone ? ` ${ctx.phone}` : "";
  switch (code) {
    case "CANCELLATION_CUTOFF":
      return `Changes within ${ctx.cutoffHours ?? 2} hours of the appointment must be made by phone:${phone || " please call the clinic"}.`;
    case "RESCHEDULE_CUTOFF":
      return ctx.audience === "patient" ? `Changes within ${ctx.cutoffHours ?? 2} hours of the appointment must be made by phone:${phone || " please call the clinic"}.` : null;
    case "RESCHEDULE_LIMIT":
      return `This appointment has already been moved ${ctx.maxReschedules ?? 2} times. Please contact UHC.`;
    case "CHECK_IN_NOT_OPEN":
      return "Check-in opens on the day of the appointment.";
    case "CHECK_IN_REQUIRED":
      return "Check the patient in before starting an in-clinic consultation.";
    case "TOO_EARLY":
      return "You can start 15 minutes before the appointment time.";
    case "START_WINDOW_CLOSED":
      return "The day of this appointment has passed.";
    case "NO_SHOW_TOO_EARLY":
      return "A no-show can be recorded 15 minutes after the start time.";
    case "CONSULTATION_IN_PROGRESS":
      return "Finish the consultation in progress first.";
    case "ALREADY_CHECKED_IN":
      return action === "check_in" ? "Already checked in." : null;
    default:
      return null;
  }
}

/** Payment wording. No gateway exists: money is received in person and recorded by staff. */
export const PAYMENT: Record<PaymentStatus, { label: string; tone: Tone; detail: string }> = {
  not_required: { label: "No fee", tone: "slate", detail: "No payment required" },
  unpaid: { label: "Not paid yet", tone: "amber", detail: "Not paid yet. Pay at the clinic or as instructed." },
  paid: { label: "Paid", tone: "green", detail: "Paid" },
  reversed: { label: "Entry reversed", tone: "slate", detail: "The payment entry was reversed" },
  refunded: { label: "Refunded", tone: "slate", detail: "Refunded" },
};

/** Whether a payment badge adds information on a list row (hidden for appointments that will never be paid). */
export const showsPayment = (status: AppointmentStatus, payment: PaymentStatus) =>
  payment !== "not_required" && (payment !== "unpaid" || status === "confirmed" || status === "in_progress" || status === "completed");

/** Integer paise → rupees for form inputs ("400" or "400.50"). */
export const rupees = (minor: number) => (minor / 100).toFixed(minor % 100 === 0 ? 0 : 2);
