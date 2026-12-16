export type Overview = {
  generated_at: string;
  consult: {
    today_total: number;
    today_by_status: Record<string, number>;
    pending_confirmation: number;
    reschedule_requests_open: number;
    doctors_published: number;
    doctors_awaiting_review: number;
  };
  rentals: { new_enquiries: number; follow_ups_due: number; active_holds: number; tenancies_ending_30_days: number };
  people: { patients: number; staff: number };
  content: { testimonials_published: number };
};

export type SettingValue = number | string | number[] | string[];
export type SettingItem = {
  key: string;
  group: string;
  label: string;
  help: string | null;
  type: "int" | "text" | "int_list" | "host_list";
  min: number | null;
  max: number | null;
  editable: boolean;
  value: SettingValue;
  default: SettingValue;
  changed_at: string | null;
};
export type SettingsResponse = { data: { groups: string[]; items: SettingItem[] }; meta?: { changed: string[] } };

export type AuditRow = {
  id: string;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  actor: { id: string; name: string; email: string } | null;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  reason: string | null;
  request_id: string | null;
  ip_address: string | null;
  created_at: string;
};

export type Testimonial = {
  id: string;
  author_name: string;
  author_role: "patient" | "doctor";
  author_title: string | null;
  quote: string;
  is_published: boolean;
  sort_order: number;
};
