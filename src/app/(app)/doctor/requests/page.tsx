import type { Metadata } from "next";
import { DoctorRequestsPage } from "@/features/appointments/DoctorPages";

export const metadata: Metadata = { title: "Requests" };

export default function Page() {
  return <DoctorRequestsPage />;
}
