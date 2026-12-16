import type { IconName } from "@/components/ui/Icon";

type ClinicFeature = { label: string; icon: IconName; advancedOnly?: true };

export const clinicFeatures: ClinicFeature[] = [
  { label: "Dedicated clinic phone number", icon: "phone", advancedOnly: true },
  { label: "Furnished private consultation room", icon: "stethoscope" },
  { label: "Trained coordinator", icon: "users" },
  { label: "Front desk reception", icon: "building" },
  { label: "Appointment management", icon: "calendar" },
  { label: "Clinic assistant support", icon: "user" },
  { label: "Online consultations", icon: "video" },
  { label: "Patient waiting lounge", icon: "sofa" },
  { label: "On-demand pharmacy services", icon: "pill" },
  { label: "Housekeeping services", icon: "sparkles" },
  { label: "Parking access", icon: "car" },
  { label: "Clinic stationery", icon: "edit" },
  { label: "Backup power", icon: "zap" },
  { label: "Wi-Fi access", icon: "wifi" },
  { label: "Air conditioning (select rooms)", icon: "snowflake" },
  { label: "CCTV surveillance", icon: "shield" },
];

export const beginnerFeatures = clinicFeatures.filter(({ advancedOnly }) => !advancedOnly);
