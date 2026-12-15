import type { IconName } from "@/components/ui/Icon";

export type ClinicFeature = { label: string; icon: IconName };

export const beginnerFeatures: ClinicFeature[] = [
  { label: "Online consultations", icon: "video" },
  { label: "Front desk reception", icon: "building" },
  { label: "Clinic assistant support", icon: "user" },
  { label: "Wi-Fi access", icon: "wifi" },
  { label: "Housekeeping services", icon: "sparkles" },
  { label: "Patient waiting lounge", icon: "sofa" },
  { label: "CCTV surveillance", icon: "shield" },
  { label: "Backup power", icon: "zap" },
  { label: "On-demand pharmacy services", icon: "pill" },
  { label: "Parking access", icon: "car" },
  { label: "Appointment management", icon: "calendar" },
  { label: "Clinic stationery", icon: "edit" },
];

export const advancedExtras: ClinicFeature[] = [
  { label: "Dedicated clinic phone number", icon: "phone" },
];
