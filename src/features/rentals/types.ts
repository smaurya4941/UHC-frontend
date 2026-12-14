/** Shapes returned by the Rent a Clinic API (backend RentalPresenter). IDs are strings, money is integer paise, rental dates are YYYY-MM-DD. */

export type Availability = { status: "available" | "reserved" | "occupied" | "maintenance" | "inactive" | "unknown"; available_from: string | null };

export type PublicClinic = {
  id: string;
  slug: string;
  title: string;
  room_number: string;
  floor: string;
  floor_number: number;
  building: { name: string; address: string };
  area_sqft: string;
  furnishing: string | null;
  description: string | null;
  facilities: { id: string; name: string; icon: string | null }[];
  specialties: { slug: string; name: string }[];
  images: { id: string; url: string; alt: string }[];
  show_price: boolean;
  rent_minor: number | null;
  currency: "INR";
  availability: Availability;
  period_free?: boolean;
};

export type Page<T> = { data: T[]; meta: { page: number; per_page: number; total: number } };

export type Building = { id: string; name: string; address: string; active: boolean };
export type Floor = { id: string; building_id: string; number: number; label: string };
export type Facility = { id: string; name: string; icon: string | null; active: boolean };

export type ClinicStatus = "active" | "maintenance" | "inactive";

export type AdminClinic = {
  id: string;
  slug: string;
  title: string;
  building: { id: string; name: string };
  floor: { id: string; label: string; number: number };
  room_number: string;
  area_sqft: string;
  description: string | null;
  furnishing: string | null;
  operational_status: ClinicStatus;
  published: boolean;
  show_price: boolean;
  rent_minor: number | null;
  deposit_minor: number | null;
  available_from: string | null;
  internal_notes: string | null;
  consultation_room_id: string | null;
  version: number;
  facility_ids: string[];
  specialization_ids: string[];
  images: { id: string; url: string; alt: string; sort_order: number }[];
  availability: Availability | null;
};

export type Block = { id: string; clinic_id: string; starts_on: string; ends_on: string; reason: string; emergency: boolean; released_at: string | null };

export type Conflict = { type: string; starts_on?: string; ends_on?: string; reference?: string; starts_at?: string };

export type EnquiryStatus = "new" | "contacted" | "visit_scheduled" | "under_discussion" | "accepted" | "rejected" | "withdrawn";
export type VisitStatus = "requested" | "scheduled" | "completed" | "cancelled" | "no_show";

export type Visit = {
  id: string;
  enquiry_id: string;
  status: VisitStatus;
  requested_at: string | null;
  scheduled_at: string | null;
  clinic: { id: string; title: string; room_number: string } | null;
  assigned_to: { id: string; name: string } | null;
  notes: string | null;
  enquiry: { reference: string; name: string; phone: string } | null;
};

export type Note = { id: string; note: string; author: string | null; created_at: string };

export type Enquiry = {
  id: string;
  reference: string;
  status: EnquiryStatus;
  name: string;
  phone: string;
  email: string | null;
  specialty: string;
  requirements: string | null;
  budget_minor: number | null;
  move_in: string | null;
  preferred_visit: string | null;
  next_follow_up_at: string | null;
  assigned_to: { id: string; name: string } | null;
  clinic: { id: string; title: string; room_number: string } | null;
  consent_version: string;
  consent_at: string;
  created_at: string;
  version: number;
  notes?: Note[];
  visits?: Visit[];
  reservations?: Reservation[];
  allocations?: Allocation[];
  allocated?: boolean;
};

export type Tenant = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  user_id: string | null;
  verified: boolean;
  verified_at: string | null;
  verification_reference: string | null;
  created_at: string;
  allocations?: Allocation[];
};

export type Reservation = {
  id: string;
  clinic_id: string;
  enquiry_id: string;
  starts_on: string;
  ends_on: string;
  expires_at: string;
  status: "active" | "converted" | "released" | "expired";
  reason: string | null;
  clinic: { title: string; room_number: string } | null;
  enquiry: { reference: string; name: string } | null;
};

export type Allocation = {
  id: string;
  clinic_id: string;
  tenant_id: string;
  enquiry_id: string | null;
  reservation_id: string | null;
  starts_on: string;
  ends_on: string;
  last_day: string;
  effective_end: string | null;
  status: "scheduled" | "active" | "ended" | "terminated" | "cancelled";
  rent_minor: number;
  deposit_minor: number;
  inclusions: string;
  agreement_reference: string;
  agreement_confirmed_at: string;
  reason: string | null;
  created_at: string;
  clinic: { title: string; room_number: string } | null;
  tenant: { name: string; phone: string } | null;
};

export type Occupancy = {
  date: string;
  total_clinics: number;
  by_status: Record<"available" | "reserved" | "occupied" | "maintenance" | "inactive", number>;
  clinics_with_tenancy: number;
  occupancy_rate_percent: number;
};
