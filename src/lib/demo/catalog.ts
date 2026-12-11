/** Derived demo catalogue used by the home, consult and rent pages. */
import type { IconName } from "@/components/ui/Icon";
import { DOCTORS, type Mode } from "./data";

/** Lowest fee for a specialization in one mode, or null if no doctor offers that mode. */
export function fromFee(spec: string, mode: Mode): number | null {
  const fees = DOCTORS.filter((d) => d.specialization === spec).flatMap((d) => d.services.filter((s) => s.mode === mode).map((s) => s.fee_minor));
  return fees.length ? Math.min(...fees) : null;
}

/** Lowest fee across all doctors in one mode. */
export function lowestModeFee(mode: Mode): number {
  return Math.min(...DOCTORS.flatMap((d) => d.services.filter((s) => s.mode === mode).map((s) => s.fee_minor)));
}

/** "Floor 2" for the first in-clinic doctor of a specialization, or null if all are online-only. */
export function floorOf(spec: string): string | null {
  const room = DOCTORS.find((d) => d.specialization === spec && d.room)?.room;
  return room ? (room.split("·")[1]?.trim() ?? null) : null;
}

/** Everyday concerns mapped to the specialization that handles them. */
export const CONCERNS: { title: string; spec: string }[] = [
  { title: "Cough, cold or fever", spec: "general-medicine" },
  { title: "Skin, hair or acne", spec: "dermatology" },
  { title: "Child not feeling well", spec: "paediatrics" },
  { title: "Periods or pregnancy", spec: "gynaecology" },
  { title: "Stress, anxiety or sleep", spec: "psychiatry" },
  { title: "BP or heart check-up", spec: "cardiology" },
  { title: "Back or joint pain", spec: "orthopaedics" },
  { title: "Ear, nose or throat", spec: "ent" },
];

export const CONSULT_BENEFITS: { icon: IconName; title: string; text: string }[] = [
  { icon: "shield", title: "Verified doctors", text: "UHC checks every doctor's medical registration before their profile goes live." },
  { icon: "rupee", title: "Fees shown upfront", text: "See the exact fee for online and in-clinic visits before you request." },
  { icon: "video", title: "Online or in person", text: "Choose a video consultation from home or a visit at UHC Tower." },
  { icon: "file", title: "Digital prescriptions", text: "Your prescriptions stay in your dashboard, ready to download." },
  { icon: "lock", title: "Private by default", text: "Your reason for visit is seen only by your doctor and the clinic." },
  { icon: "calendar", title: "Free cancellation", text: "Cancel at no cost up to 2 hours before your appointment." },
];

export const RENT_FAQS = [
  { q: "What is included in the monthly rent?", a: "The furnished room, shared reception, waiting lounges, housekeeping, Wi-Fi and building power backup (demo terms; final terms come from UHC)." },
  { q: "How long is the agreement?", a: "Clinics are rented monthly. The leasing team explains the minimum term and notice period during your visit." },
  { q: "Can patients book me online?", a: "Yes. Once your profile is verified, patients can find you in the UHC directory and request online or in-clinic appointments." },
  { q: "Can I visit before deciding?", a: "Yes. Send an enquiry and the leasing team will arrange a visit to the available clinics and shared facilities." },
];
