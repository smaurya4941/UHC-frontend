import type { Metadata } from "next";
import { StaffToday } from "@/features/appointments/StaffPages";

export const metadata: Metadata = { title: "Reception" };

export default function ReceptionDashboardPage() {
  return <StaffToday base="/reception" />;
}
