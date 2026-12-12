/**
 * Fictional demo data for the client-presentation UI (no backend needed).
 *
 * Every person, clinic, number and reference here is invented. Replace these imports with
 * API calls (src/lib/api.ts) when the backend is wired in; the shapes follow the Phase 6/7
 * API resources closely (fees in integer paise, times as IST wall-clock, string IDs).
 *
 * Content rules from Phase 3 (D03-12): no review stars, patient counts, "best doctor" claims
 * or success percentages.
 */
import type { IconName } from "@/components/ui/Icon";

export type Mode = "online" | "in_clinic";

/** Full Tailwind class strings (kept literal so Tailwind can see them). */
export const TONES = {
  blue: { grad: "from-sky-400 to-blue-600", soft: "bg-sky-50 text-blue-700", ring: "ring-sky-200" },
  violet: { grad: "from-violet-400 to-indigo-600", soft: "bg-violet-50 text-violet-700", ring: "ring-violet-200" },
  teal: { grad: "from-emerald-300 to-teal-600", soft: "bg-teal-50 text-teal-700", ring: "ring-teal-200" },
  coral: { grad: "from-orange-300 to-rose-500", soft: "bg-rose-50 text-rose-700", ring: "ring-rose-200" },
  amber: { grad: "from-amber-300 to-orange-500", soft: "bg-amber-50 text-amber-800", ring: "ring-amber-200" },
  pink: { grad: "from-pink-300 to-fuchsia-600", soft: "bg-pink-50 text-pink-700", ring: "ring-pink-200" },
} as const;
export type Tone = keyof typeof TONES;

export type Specialization = { slug: string; name: string; icon: IconName; tone: Tone; blurb: string };

export const SPECIALIZATIONS: Specialization[] = [
  { slug: "general-medicine", name: "General Medicine", icon: "stethoscope", tone: "blue", blurb: "Fever, infections, lifestyle and everyday health" },
  { slug: "cardiology", name: "Cardiology", icon: "heart", tone: "coral", blurb: "Heart health, blood pressure and cholesterol" },
  { slug: "paediatrics", name: "Paediatrics", icon: "baby", tone: "amber", blurb: "Care for infants, children and teens" },
  { slug: "dermatology", name: "Dermatology", icon: "sparkles", tone: "pink", blurb: "Skin, hair and nail concerns" },
  { slug: "orthopaedics", name: "Orthopaedics", icon: "bone", tone: "teal", blurb: "Bones, joints, back pain and sports injuries" },
  { slug: "gynaecology", name: "Gynaecology", icon: "flower", tone: "violet", blurb: "Women's health and pregnancy care" },
  { slug: "ent", name: "ENT", icon: "ear", tone: "blue", blurb: "Ear, nose and throat care" },
  { slug: "psychiatry", name: "Psychiatry", icon: "brain", tone: "violet", blurb: "Mental health and emotional wellbeing" },
];

export type Service = { mode: Mode; fee_minor: number; duration_minutes: number };
/** Weekly hours, IST. weekdays: ISO 1 (Mon) … 7 (Sun). */
export type WeeklyBlock = { weekdays: number[]; start: string; end: string; modes: Mode[] };

export type DemoDoctor = {
  id: string;
  slug: string;
  name: string;
  initials: string;
  tone: Tone;
  specialization: string; // slug
  qualifications: string;
  experience_years: number;
  languages: string[];
  biography: string;
  focus: string[];
  services: Service[];
  room: string | null;
  schedule: WeeklyBlock[];
  education: { title: string; place: string }[];
};

export const DOCTORS: DemoDoctor[] = [
  {
    id: "101",
    slug: "dr-ananya-rao",
    name: "Dr. Ananya Rao",
    initials: "AR",
    tone: "blue",
    specialization: "general-medicine",
    qualifications: "MBBS, MD (Internal Medicine)",
    experience_years: 12,
    languages: ["English", "Hindi", "Kannada"],
    biography:
      "Dr. Ananya Rao is a consultant physician focused on preventive care and long-term management of diabetes, thyroid and blood-pressure conditions. She believes in clear explanations and practical plans that fit everyday life.",
    focus: ["Diabetes & thyroid", "Preventive health checks", "Fever & infections", "Lifestyle counselling"],
    services: [
      { mode: "online", fee_minor: 50000, duration_minutes: 20 },
      { mode: "in_clinic", fee_minor: 70000, duration_minutes: 20 },
    ],
    room: "Clinic 204 · Floor 2",
    schedule: [
      { weekdays: [1, 2, 3, 4, 5], start: "09:00", end: "13:00", modes: ["online", "in_clinic"] },
      { weekdays: [1, 3, 5], start: "17:00", end: "20:00", modes: ["online"] },
      { weekdays: [6], start: "10:00", end: "14:00", modes: ["in_clinic"] },
    ],
    education: [
      { title: "MD, Internal Medicine", place: "Demo Institute of Medical Sciences" },
      { title: "MBBS", place: "Example Medical College" },
    ],
  },
  {
    id: "102",
    slug: "dr-vikram-sethi",
    name: "Dr. Vikram Sethi",
    initials: "VS",
    tone: "coral",
    specialization: "cardiology",
    qualifications: "MBBS, MD, DM (Cardiology)",
    experience_years: 18,
    languages: ["English", "Hindi", "Punjabi"],
    biography:
      "Dr. Vikram Sethi is an interventional cardiologist who helps patients understand and manage heart conditions, from chest pain and palpitations to hypertension and post-procedure follow-up.",
    focus: ["Hypertension", "Chest pain evaluation", "Heart rhythm concerns", "Cardiac rehab follow-up"],
    services: [
      { mode: "online", fee_minor: 90000, duration_minutes: 30 },
      { mode: "in_clinic", fee_minor: 120000, duration_minutes: 30 },
    ],
    room: "Clinic 301 · Floor 3",
    schedule: [
      { weekdays: [1, 2, 4, 5], start: "10:00", end: "14:00", modes: ["in_clinic"] },
      { weekdays: [2, 4], start: "18:00", end: "20:00", modes: ["online"] },
    ],
    education: [
      { title: "DM, Cardiology", place: "Demo Heart Institute" },
      { title: "MD, General Medicine", place: "Example Medical College" },
    ],
  },
  {
    id: "103",
    slug: "dr-meera-iyer",
    name: "Dr. Meera Iyer",
    initials: "MI",
    tone: "amber",
    specialization: "paediatrics",
    qualifications: "MBBS, DCH, MD (Paediatrics)",
    experience_years: 10,
    languages: ["English", "Hindi", "Tamil"],
    biography:
      "Dr. Meera Iyer cares for newborns, children and adolescents. Parents value her calm approach to vaccinations, growth and development checks, and common childhood illnesses.",
    focus: ["Newborn care", "Vaccinations", "Growth & nutrition", "Childhood allergies"],
    services: [
      { mode: "online", fee_minor: 60000, duration_minutes: 20 },
      { mode: "in_clinic", fee_minor: 80000, duration_minutes: 20 },
    ],
    room: "Clinic 112 · Floor 1",
    schedule: [
      { weekdays: [1, 2, 3, 4, 5, 6], start: "10:00", end: "13:00", modes: ["in_clinic"] },
      { weekdays: [1, 2, 3, 4, 5], start: "16:00", end: "18:00", modes: ["online"] },
    ],
    education: [
      { title: "MD, Paediatrics", place: "Demo Children's Hospital" },
      { title: "DCH", place: "Example Medical College" },
    ],
  },
  {
    id: "104",
    slug: "dr-kabir-malhotra",
    name: "Dr. Kabir Malhotra",
    initials: "KM",
    tone: "pink",
    specialization: "dermatology",
    qualifications: "MBBS, MD (Dermatology)",
    experience_years: 8,
    languages: ["English", "Hindi"],
    biography:
      "Dr. Kabir Malhotra treats acne, eczema, pigmentation, hair fall and other skin conditions with evidence-based care and simple daily routines.",
    focus: ["Acne & scars", "Hair fall", "Eczema & allergies", "Pigmentation"],
    services: [{ mode: "online", fee_minor: 60000, duration_minutes: 15 }],
    room: null,
    schedule: [
      { weekdays: [1, 2, 3, 4, 5], start: "11:00", end: "15:00", modes: ["online"] },
      { weekdays: [6, 7], start: "10:00", end: "12:00", modes: ["online"] },
    ],
    education: [
      { title: "MD, Dermatology", place: "Demo Institute of Skin Sciences" },
      { title: "MBBS", place: "Example Medical College" },
    ],
  },
  {
    id: "105",
    slug: "dr-rohan-desai",
    name: "Dr. Rohan Desai",
    initials: "RD",
    tone: "teal",
    specialization: "orthopaedics",
    qualifications: "MBBS, MS (Orthopaedics)",
    experience_years: 14,
    languages: ["English", "Hindi", "Marathi"],
    biography:
      "Dr. Rohan Desai treats joint pain, back and neck problems and sports injuries. He focuses on non-surgical options first and personalised exercise plans.",
    focus: ["Knee & shoulder pain", "Back & neck pain", "Sports injuries", "Arthritis"],
    services: [{ mode: "in_clinic", fee_minor: 100000, duration_minutes: 30 }],
    room: "Clinic 305 · Floor 3",
    schedule: [{ weekdays: [1, 2, 3, 4, 5, 6], start: "09:30", end: "13:30", modes: ["in_clinic"] }],
    education: [
      { title: "MS, Orthopaedics", place: "Demo Bone & Joint Institute" },
      { title: "MBBS", place: "Example Medical College" },
    ],
  },
  {
    id: "106",
    slug: "dr-sana-qureshi",
    name: "Dr. Sana Qureshi",
    initials: "SQ",
    tone: "violet",
    specialization: "gynaecology",
    qualifications: "MBBS, MS (Obstetrics & Gynaecology)",
    experience_years: 11,
    languages: ["English", "Hindi", "Urdu"],
    biography:
      "Dr. Sana Qureshi supports women through every stage of life, from menstrual health and PCOS to pregnancy care and menopause, with respectful and private consultations.",
    focus: ["PCOS & periods", "Pregnancy care", "Fertility guidance", "Menopause"],
    services: [
      { mode: "online", fee_minor: 70000, duration_minutes: 20 },
      { mode: "in_clinic", fee_minor: 90000, duration_minutes: 30 },
    ],
    room: "Clinic 210 · Floor 2",
    schedule: [
      { weekdays: [1, 3, 5], start: "10:00", end: "14:00", modes: ["in_clinic"] },
      { weekdays: [2, 4], start: "15:00", end: "19:00", modes: ["online", "in_clinic"] },
    ],
    education: [
      { title: "MS, Obstetrics & Gynaecology", place: "Demo Women's Hospital" },
      { title: "MBBS", place: "Example Medical College" },
    ],
  },
  {
    id: "107",
    slug: "dr-arjun-nair",
    name: "Dr. Arjun Nair",
    initials: "AN",
    tone: "blue",
    specialization: "ent",
    qualifications: "MBBS, MS (ENT)",
    experience_years: 9,
    languages: ["English", "Hindi", "Malayalam"],
    biography:
      "Dr. Arjun Nair manages sinus problems, ear infections, hearing concerns, tonsils and voice issues for adults and children.",
    focus: ["Sinusitis", "Ear infections", "Tonsils & throat", "Hearing concerns"],
    services: [
      { mode: "online", fee_minor: 50000, duration_minutes: 15 },
      { mode: "in_clinic", fee_minor: 70000, duration_minutes: 20 },
    ],
    room: "Clinic 118 · Floor 1",
    schedule: [
      { weekdays: [2, 3, 4, 5, 6], start: "11:00", end: "15:00", modes: ["in_clinic"] },
      { weekdays: [1], start: "10:00", end: "13:00", modes: ["online"] },
    ],
    education: [
      { title: "MS, ENT", place: "Demo ENT Institute" },
      { title: "MBBS", place: "Example Medical College" },
    ],
  },
  {
    id: "108",
    slug: "dr-nisha-kapoor",
    name: "Dr. Nisha Kapoor",
    initials: "NK",
    tone: "violet",
    specialization: "psychiatry",
    qualifications: "MBBS, MD (Psychiatry)",
    experience_years: 7,
    languages: ["English", "Hindi"],
    biography:
      "Dr. Nisha Kapoor offers confidential support for anxiety, low mood, sleep problems and stress, combining medical care with practical coping strategies.",
    focus: ["Anxiety & stress", "Depression", "Sleep problems", "Work-life balance"],
    services: [{ mode: "online", fee_minor: 100000, duration_minutes: 45 }],
    room: null,
    schedule: [
      { weekdays: [1, 2, 3, 4], start: "14:00", end: "19:00", modes: ["online"] },
      { weekdays: [6], start: "10:00", end: "13:00", modes: ["online"] },
    ],
    education: [
      { title: "MD, Psychiatry", place: "Demo Institute of Mental Health" },
      { title: "MBBS", place: "Example Medical College" },
    ],
  },
];

export const specializationOf = (slug: string) => SPECIALIZATIONS.find((s) => s.slug === slug)!;
export const doctorBySlug = (slug: string) => DOCTORS.find((d) => d.slug === slug);
export const lowestFee = (d: DemoDoctor) => Math.min(...d.services.map((s) => s.fee_minor));

export const fee = (minor: number) =>
  minor === 0 ? "Free" : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(minor / 100);
export const modeLabel = (mode: Mode) => (mode === "online" ? "Online" : "In-clinic");

/* ------------------------------------------------------------------ Find a Clinic */

export type DemoClinic = {
  slug: string;
  name: string;
  floor: number;
  area_sqft: number;
  rent_minor: number;
  status: "available" | "reserved" | "occupied";
  tone: Tone;
  suits: string;
  facilities: { icon: IconName; label: string }[];
  /** Room photo in public/clinics/rooms (Pexels stock until the client supplies real photos). */
  image: string;
};

const STANDARD: DemoClinic["facilities"] = [
  { icon: "snowflake", label: "Air-conditioned" },
  { icon: "wifi", label: "High-speed Wi-Fi" },
  { icon: "sofa", label: "Shared waiting lounge" },
];

export const CLINICS: DemoClinic[] = [
  { slug: "clinic-105", name: "Clinic 105", floor: 1, area_sqft: 180, rent_minor: 4500000, status: "available", tone: "teal", suits: "General practice, paediatrics", facilities: [...STANDARD, { icon: "droplet", label: "Wash basin" }], image: "/clinics/rooms/clinic-105.webp" },
  { slug: "clinic-207", name: "Clinic 207", floor: 2, area_sqft: 220, rent_minor: 5500000, status: "available", tone: "violet", suits: "Gynaecology, dermatology", facilities: [...STANDARD, { icon: "lock", label: "Attached exam room" }], image: "/clinics/rooms/clinic-207.webp" },
  { slug: "clinic-214", name: "Clinic 214", floor: 2, area_sqft: 160, rent_minor: 4000000, status: "reserved", tone: "amber", suits: "Counselling, online practice", facilities: STANDARD, image: "/clinics/rooms/clinic-214.webp" },
  { slug: "clinic-308", name: "Clinic 308", floor: 3, area_sqft: 260, rent_minor: 6500000, status: "available", tone: "coral", suits: "Orthopaedics, physiotherapy", facilities: [...STANDARD, { icon: "lift", label: "Stretcher-sized lift" }], image: "/clinics/rooms/clinic-308.webp" },
  { slug: "clinic-312", name: "Clinic 312", floor: 3, area_sqft: 200, rent_minor: 5000000, status: "occupied", tone: "blue", suits: "ENT, ophthalmology", facilities: [...STANDARD, { icon: "droplet", label: "Wash basin" }], image: "/clinics/rooms/clinic-312.webp" },
  { slug: "clinic-401", name: "Clinic 401", floor: 4, area_sqft: 300, rent_minor: 7500000, status: "available", tone: "pink", suits: "Dental, minor procedures", facilities: [...STANDARD, { icon: "zap", label: "Power backup" }], image: "/clinics/rooms/clinic-401.webp" },
];

export const BUILDING_FACILITIES: { icon: IconName; title: string; text: string }[] = [
  { icon: "users", title: "Shared reception", text: "Front-desk team handles walk-ins, check-ins and payments for every clinic." },
  { icon: "sofa", title: "Waiting lounges", text: "Comfortable, air-conditioned waiting areas on every floor." },
  { icon: "lift", title: "Lifts & access", text: "Step-free entrance and lifts that fit a wheelchair or stretcher." },
  { icon: "car", title: "Visitor parking", text: "Basement parking for patients and doctors." },
  { icon: "zap", title: "Power backup", text: "Full building backup so consultations are never interrupted." },
  { icon: "shield", title: "Security & CCTV", text: "24×7 security staff and monitored common areas." },
];

/* ------------------------------------------------------------------ Patient portal */

export type AppointmentStatus = "pending_confirmation" | "confirmed" | "completed" | "cancelled" | "expired";
export type PaymentStatus = "unpaid" | "paid" | "not_required";

/** dayOffset is relative to "today" (IST) so the demo always looks current. */
export type DemoAppointment = {
  reference: string;
  doctor: string; // slug
  mode: Mode;
  dayOffset: number;
  time: string; // HH:mm IST
  status: AppointmentStatus;
  payment: PaymentStatus;
  reason?: string;
  prescription?: boolean;
};

export const PATIENT = { name: "Riya Sharma", firstName: "Riya", email: "riya.sharma@patient.example.com", phone: "+91 98100 00000", initials: "RS" };

export const PATIENT_APPOINTMENTS: DemoAppointment[] = [
  { reference: "UHC-24-1042", doctor: "dr-ananya-rao", mode: "online", dayOffset: 1, time: "10:20", status: "confirmed", payment: "unpaid", reason: "Follow-up on thyroid report" },
  { reference: "UHC-24-1047", doctor: "dr-kabir-malhotra", mode: "online", dayOffset: 3, time: "11:30", status: "pending_confirmation", payment: "unpaid", reason: "Hair fall since 3 months" },
  { reference: "UHC-24-1051", doctor: "dr-rohan-desai", mode: "in_clinic", dayOffset: 6, time: "10:00", status: "confirmed", payment: "unpaid", reason: "Knee pain after running" },
  { reference: "UHC-24-0988", doctor: "dr-ananya-rao", mode: "in_clinic", dayOffset: -12, time: "09:40", status: "completed", payment: "paid", reason: "Annual health check", prescription: true },
  { reference: "UHC-24-0951", doctor: "dr-meera-iyer", mode: "in_clinic", dayOffset: -26, time: "11:00", status: "completed", payment: "paid", reason: "Vaccination for nephew (guardian)", prescription: true },
  { reference: "UHC-24-0930", doctor: "dr-sana-qureshi", mode: "online", dayOffset: -33, time: "16:20", status: "cancelled", payment: "not_required" },
  { reference: "UHC-24-0902", doctor: "dr-arjun-nair", mode: "online", dayOffset: -41, time: "10:15", status: "expired", payment: "not_required" },
];

/* ------------------------------------------------------------------ Doctor portal (Dr. Ananya Rao) */

export type QueueItem = {
  reference: string;
  patient: string;
  initials: string;
  age: number;
  mode: Mode;
  time: string;
  status: "confirmed" | "in_progress" | "completed" | "pending_confirmation";
  attendance?: "checked_in" | "not_checked_in";
  link?: boolean;
  reason: string;
};

export const DOCTOR_ME = "dr-ananya-rao";

export const TODAY_QUEUE: QueueItem[] = [
  { reference: "UHC-24-1060", patient: "Aman Verma", initials: "AV", age: 34, mode: "in_clinic", time: "09:00", status: "completed", attendance: "checked_in", reason: "Persistent cough" },
  { reference: "UHC-24-1061", patient: "Pooja Nair", initials: "PN", age: 29, mode: "online", time: "09:40", status: "completed", link: true, reason: "Thyroid medication review" },
  { reference: "UHC-24-1062", patient: "Harish Gupta", initials: "HG", age: 58, mode: "in_clinic", time: "10:20", status: "in_progress", attendance: "checked_in", reason: "BP and sugar follow-up" },
  { reference: "UHC-24-1063", patient: "Sneha Pillai", initials: "SP", age: 41, mode: "online", time: "11:00", status: "confirmed", link: true, reason: "Fatigue and low energy" },
  { reference: "UHC-24-1064", patient: "Rahul Jain", initials: "RJ", age: 26, mode: "in_clinic", time: "11:40", status: "confirmed", attendance: "not_checked_in", reason: "Fever for 2 days" },
  { reference: "UHC-24-1065", patient: "Fatima Sheikh", initials: "FS", age: 47, mode: "online", time: "12:20", status: "confirmed", link: false, reason: "Diabetes diet plan" },
];

export const DOCTOR_REQUESTS = [
  { reference: "UHC-24-1070", patient: "Kunal Arora", initials: "KA", mode: "online" as Mode, dayOffset: 1, time: "17:20", expiresIn: "1 h 20 m", reason: "Migraine episodes" },
  { reference: "UHC-24-1071", patient: "Divya Menon", initials: "DM", mode: "in_clinic" as Mode, dayOffset: 2, time: "09:40", expiresIn: "3 h 05 m", reason: "Pre-employment check-up" },
  { reference: "UHC-24-1072", patient: "Imran Khan", initials: "IK", mode: "online" as Mode, dayOffset: 2, time: "18:00", expiresIn: "5 h 40 m", reason: "Blood test review" },
];

/** Confirmed appointments per day for the next 7 days (doctor week strip). */
export const WEEK_LOAD = [6, 8, 5, 9, 7, 4, 0];

export const FAQS = [
  { q: "How do I know a doctor is verified?", a: "UHC checks every doctor's medical registration and qualifications before their profile is published. Only verified doctors appear in the directory." },
  { q: "Is my appointment confirmed immediately?", a: "You send a request for a free time slot. The doctor or clinic confirms it, usually within a couple of hours, and you get a notification." },
  { q: "How do online consultations work?", a: "Before your appointment the doctor shares a secure video link. The Join button in your dashboard opens 15 minutes before the start time." },
  { q: "How do I pay?", a: "Pay at the reception desk for in-clinic visits, or as instructed by the clinic for online consultations. There is no online card payment on this site." },
];

/** Demo contact details, used until admins enter real ones in backend settings (GET /site-info). */
export const DEMO_CONTACT = {
  address: "CIPL Office, Sector 18, Noida, Uttar Pradesh 201301 (demo address)",
  contact_phone: "+91 120 400 0000",
  contact_email: "care@uhc.example.com",
  hours: "Mon–Sat 8:00 AM – 9:00 PM · Sun 9:00 AM – 2:00 PM",
};
