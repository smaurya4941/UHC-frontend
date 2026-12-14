import type { Metadata } from "next";
import { PatientOverview } from "@/features/appointments/PatientPages";

export const metadata: Metadata = { title: "My dashboard" };

export default function PatientDashboardPage() {
  return <PatientOverview />;
}
