import { Suspense } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";

export default function PatientLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <Suspense fallback={<p className="p-6">Loading…</p>}>
    <DashboardShell
      roles={["patient"]}
      title="Patient"
      nav={[
        { href: "/dashboard", label: "Overview" },
        { href: "/dashboard/appointments", label: "Appointments" },
        { href: "/dashboard/prescriptions", label: "Prescriptions" },
        { href: "/dashboard/notifications", label: "Notifications" },
        { href: "/dashboard/account", label: "My account" },
      ]}
    >
      {children}
    </DashboardShell>
    </Suspense>
  );
}
