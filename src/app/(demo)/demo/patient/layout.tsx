import type { Metadata } from "next";
import { PortalShell } from "@/features/demo/portal/PortalShell";
import { PATIENT, PATIENT_APPOINTMENTS } from "@/lib/demo/data";

export const metadata: Metadata = {
  title: { default: "My health", template: "%s · Patient portal (demo) | UHC" },
  robots: { index: false, follow: false },
};

export default function PatientDemoLayout({ children }: LayoutProps<"/demo/patient">) {
  const upcoming = PATIENT_APPOINTMENTS.filter((a) => a.status === "confirmed" || a.status === "pending_confirmation").length;
  return (
    <PortalShell
      area="Patient portal"
      user={{ name: PATIENT.name, detail: PATIENT.email, initials: PATIENT.initials, tone: "coral" }}
      nav={[
        { href: "/demo/patient", label: "Overview", icon: "home" },
        { href: "/demo/patient/appointments", label: "Appointments", icon: "calendar", badge: upcoming },
        { href: "/demo/patient/prescriptions", label: "Prescriptions", icon: "file" },
        { href: "/doctors", label: "Find a doctor", icon: "search" },
      ]}
    >
      {children}
    </PortalShell>
  );
}
