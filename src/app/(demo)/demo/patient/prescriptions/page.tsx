import type { Metadata } from "next";
import { PatientPrescriptions } from "@/features/demo/portal/PatientPrescriptions";

export const metadata: Metadata = { title: "Prescriptions" };

export default function PatientPrescriptionsPage() {
  return <PatientPrescriptions />;
}
