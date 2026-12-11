import type { Metadata } from "next";
import { DoctorAvailability } from "@/features/demo/portal/DoctorAvailability";

export const metadata: Metadata = { title: "Availability" };

export default function Page() {
  return <DoctorAvailability />;
}
