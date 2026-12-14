import type { Metadata } from "next";
import { AssistedBooking } from "@/features/appointments/StaffPages";

export const metadata: Metadata = { title: "Book for a patient" };

export default function Page() {
  return <AssistedBooking base="/reception" />;
}
