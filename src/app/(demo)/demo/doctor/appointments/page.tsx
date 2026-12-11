import type { Metadata } from "next";
import { DoctorAppointments } from "@/features/demo/portal/DoctorAppointments";

export const metadata: Metadata = { title: "Appointments" };

export default function Page() {
  return <DoctorAppointments />;
}
