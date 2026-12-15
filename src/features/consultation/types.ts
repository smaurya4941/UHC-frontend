/** Mirrors the Phase 8 API (docs/reference/api-reference.md → "Implemented Phase 8 routes"). */
import type { PaymentStatus } from "@/features/appointments/types";

export type LinkState = "not_set" | "not_open" | "open" | "closed";

/** Doctor view carries `url` while the appointment is live; patient view carries `state` and `url` only when open; staff get the flags. */
export type MeetingLinkView = {
  set: boolean;
  reconfirm_needed: boolean;
  provider?: string | null;
  url?: string | null;
  state?: LinkState;
  opens_at?: string;
  closes_at?: string;
  extended_until?: string | null;
};

export type PrescriptionVersion = {
  id: string;
  version: number;
  mime: string;
  size_bytes: number;
  superseded: boolean;
  correction_reason: string | null;
  uploaded_by: string | null;
  uploaded_at: string;
};

/** GET /prescriptions (patient): versions grouped by appointment, newest appointment first, current version first. */
export type PrescriptionGroup = {
  appointment: { reference: string; starts_at: string; mode: "online" | "in_clinic"; doctor: { slug: string; name: string } };
  versions: PrescriptionVersion[];
};

export type PaymentEvent = {
  id: string;
  type: "received" | "reversed" | "refunded";
  amount_minor: number;
  method: "cash" | "upi" | "card_offline" | "other" | null;
  reference: string | null;
  note: string | null;
  received_at: string | null;
  prior_event_id: string | null;
  reason: string | null;
  recorded_by: string | null;
  created_at: string;
};

export type PaymentView = {
  status: PaymentStatus;
  fee_minor: number;
  allowed_actions: string[];
  blocked_reason: Record<string, string>;
  /** Staff only. Newest first. */
  events?: PaymentEvent[];
};

export type AppNotification = {
  id: string;
  event: string;
  title: string;
  body: string;
  link: string | null;
  read: boolean;
  created_at: string;
};

export type NotificationPage = { data: AppNotification[]; meta: { page: number; per_page: number; total: number; unread: number } };
