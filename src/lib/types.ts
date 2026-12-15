export type Role = "patient" | "doctor" | "receptionist" | "admin";

/** Mirrors backend App\Enums\Permission. The API re-checks every one; the UI uses them for navigation only. */
export type Permission =
  | "profile.manage_own"
  | "appointments.book_self"
  | "appointments.view_own"
  | "doctor.profile.manage_own"
  | "doctor.schedule.manage_own"
  | "appointments.handle_assigned"
  | "consultations.conduct"
  | "patients.search"
  | "patients.create_assisted"
  | "appointments.book_for_patient"
  | "appointments.manage"
  | "payments.record"
  | "payments.correct"
  | "doctors.manage"
  | "schedules.manage_any"
  | "inventory.manage"
  | "rentals.manage"
  | "users.manage"
  | "settings.manage"
  | "audit.view";

export type PatientProfile = {
  date_of_birth: string | null;
  gender: "male" | "female" | "other" | "prefer_not_to_say" | null;
  address: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
};

export type MfaState = {
  enabled: boolean;
  /** Required by the user's role (admin, receptionist, doctor). */
  required: boolean;
  /** Required but not set up yet: only the account page is usable until it is. */
  setup_required: boolean;
  recovery_codes_remaining: number | null;
};

export type User = {
  /** IDs are strings in the API (Phase 4 §11). */
  id: string;
  name: string;
  email: string;
  phone: string | null;
  email_verified: boolean;
  email_verification_required: boolean;
  status: "active" | "suspended" | "inactive";
  roles: Role[];
  primary_role: Role | null;
  permissions: Permission[];
  mfa: MfaState;
  patient_profile?: PatientProfile | null;
  created_at: string;
};
