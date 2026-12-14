import type { Metadata } from "next";
import { StaffAppointmentsPage } from "@/features/appointments/StaffPages";

export const metadata: Metadata = { title: "Appointments" };

export default function Page() {
  return <StaffAppointmentsPage base="/reception" />;
}
