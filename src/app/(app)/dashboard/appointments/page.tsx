import type { Metadata } from "next";
import { PatientAppointmentsPage } from "@/features/appointments/PatientPages";

export const metadata: Metadata = { title: "My appointments" };

export default function Page() {
  return <PatientAppointmentsPage />;
}
