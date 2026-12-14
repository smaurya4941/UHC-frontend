/** Mirrors the Phase 7 API resources (docs/reference/api-reference.md → "Implemented Phase 7 routes"). */
export type Mode = "online" | "in_clinic";

export type AppointmentStatus =
  | "pending_confirmation"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "rejected"
  | "expired"
  | "no_show";

/** Phase 8: derived from the payment ledger on the server; independent of the appointment status. */
export type PaymentStatus = "not_required" | "unpaid" | "paid" | "reversed" | "refunded";

export type PendingReschedule = {
  id: string;
  target_starts_at: string;
  target_ends_at: string;
  expires_at: string;
};

export type Appointment = {
  id: string;
  reference: string;
  status: AppointmentStatus;
  mode: Mode;
  starts_at: string;
  ends_at: string;
  duration_minutes: number;
  fee_minor: number;
  location: string | null;
  source: "patient" | "reception" | "admin";
  expires_at: string | null;
  status_reason: string | null;
  checked_in_at: string | null;
  started_at: string | null;
  completed_at: string | null;
  reschedule_count: number;
  created_at: string;
  doctor: { id: string; slug: string; name: string };
  /** phone/email are present for staff only (masked in lists). */
  patient: { id: string; name: string; assisted: boolean; phone?: string | null; email?: string | null };
  /** Only sent to the patient and the assigned doctor, and only on the detail read. */
  reason_for_visit?: string | null;
  pending_reschedule: PendingReschedule | null;
  payment_status: PaymentStatus;
  /** Flags only (never the URL). null for in-clinic appointments. */
  meeting_link: { set: boolean; reconfirm_needed: boolean } | null;
  /** What the signed-in user may do right now: the UI shows buttons from this list, never from role checks. */
  allowed_actions: string[];
  blocked_reason: Record<string, string>;
};

export type RescheduleStatus = "pending" | "approved" | "rejected" | "withdrawn" | "expired";

export type RescheduleRequest = {
  id: string;
  status: RescheduleStatus;
  target_starts_at: string;
  target_ends_at: string;
  expires_at: string;
  reason: string | null;
  requested_by_me: boolean;
  resolution_reason: string | null;
  resolved_at: string | null;
  created_at: string;
  appointment: Appointment;
  allowed_actions: string[];
  blocked_reason: Record<string, string>;
};

export type HistoryEvent = {
  event: string;
  from_status: AppointmentStatus | null;
  to_status: AppointmentStatus;
  actor: "patient" | "doctor" | "clinic" | "system";
  actor_name?: string | null;
  old_starts_at: string | null;
  old_ends_at: string | null;
  new_starts_at: string | null;
  new_ends_at: string | null;
  reason: string | null;
  at: string;
};

export type Slot = { start: string; end: string; fee_minor: number; duration_minutes: number; mode: Mode };
export type DayCount = { date: string; free: number };

export type PatientSummary = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  assisted: boolean;
  account_status: string | null;
  birth_year: number | null;
};

/** Policy numbers quoted to patients; they come from /site-info, never hardcoded. */
export type BookingPolicy = {
  terms_version: string;
  cancel_cutoff_hours: number;
  pending_expiry_minutes: number;
  advance_days: number;
  max_reschedules: number;
};

export type BookableDoctor = {
  id: string;
  slug: string;
  name: string;
  qualifications: string;
  photo_url: string | null;
  specializations: string[];
  location: string | null;
  services: { mode: Mode; fee_minor: number; duration_minutes: number }[];
};
