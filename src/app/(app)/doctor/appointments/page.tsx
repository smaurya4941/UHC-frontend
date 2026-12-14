import type { Metadata } from "next";
import { DoctorAppointmentsPage } from "@/features/appointments/DoctorPages";

export const metadata: Metadata = { title: "Appointments" };

export default function Page() {
  return <DoctorAppointmentsPage />;
}
