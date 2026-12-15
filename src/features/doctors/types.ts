export type Item = { id: string; name: string; slug: string; active: boolean };
export type Service = {
  mode: string;
  fee_minor: number;
  duration_minutes: number;
};
export type Doctor = {
  id: string;
  slug: string;
  name: string;
  biography: string;
  qualifications: string;
  experience_years: number;
  photo_url: string | null;
  specializations: string[];
  languages: string[];
  services: Service[];
  location: string | null;
};
export type Interval = {
  starts_at: string;
  ends_at: string;
  allows_online: boolean;
  allows_in_clinic: boolean;
};
export type RecordDetail = Doctor & {
  configured_services: (Service & {enabled:boolean})[];
  email: string;
  user_id: string;
  version: number;
  account_status: string;
  registration_number: string;
  council: string;
  verification_status: string;
  published: boolean;
  photo_pending: boolean;
  review_reason: string;
  room_id: string;
  review_list?: { reference: string; starts_at: string; mode: string; status: string }[];
  language_ids: string[];
  specialization_ids: string[];
  documents: { id: string; kind: string; scan_status: string }[];
  allowed_actions: string[];
  blocked_reason: Record<string, string>;
  weekly: (Interval & { weekday: number })[];
  exceptions: { date: string; reason: string; intervals: Interval[] }[];
  history?: { action: string; reason: string; created_at: string }[];
};
/** "₹500" for whole rupees, "₹500.50" otherwise (same look as the booking screens). */
export const fee = (minor: number) =>
  minor === 0
    ? "Free"
    : new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: minor % 100 === 0 ? 0 : 2,
        maximumFractionDigits: 2,
      }).format(minor / 100);
export const modeLabel = (mode: string) =>
  mode === "online" ? "Online" : "In-clinic";
