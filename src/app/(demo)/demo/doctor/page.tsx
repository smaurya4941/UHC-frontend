import type { Metadata } from "next";
import { DoctorToday } from "@/features/demo/portal/DoctorToday";

export const metadata: Metadata = { title: "Today" };

export default function Page() {
  return <DoctorToday />;
}
