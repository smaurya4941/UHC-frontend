import type { Metadata } from "next";
import { DoctorProfile } from "@/features/demo/portal/DoctorProfile";

export const metadata: Metadata = { title: "Profile" };

export default function Page() {
  return <DoctorProfile />;
}
