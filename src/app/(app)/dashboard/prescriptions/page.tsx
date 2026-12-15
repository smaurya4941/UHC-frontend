import type { Metadata } from "next";
import { PrescriptionsPage } from "@/features/consultation/PrescriptionList";

export const metadata: Metadata = { title: "Prescriptions" };

export default function Page() {
  return <PrescriptionsPage />;
}
