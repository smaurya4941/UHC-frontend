import type { Metadata } from "next";
import { PatientAppointments } from "@/features/demo/portal/PatientAppointments";

export const metadata: Metadata = { title: "Appointments" };

export default function PatientAppointmentsPage() {
  return <PatientAppointments />;
}
