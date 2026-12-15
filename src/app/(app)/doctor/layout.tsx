import { Suspense } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";

export default function DoctorLayout({ children }: LayoutProps<"/doctor">) {
  return (
    <Suspense fallback={<p className="p-6">Loading…</p>}>
    <DashboardShell
      roles={["doctor"]}
      title="Doctor"
      nav={[
        { href: "/doctor", label: "Today" },
        { href: "/doctor/requests", label: "Requests" },
        { href: "/doctor/appointments", label: "Appointments" },
        { href: "/doctor/profile", label: "Professional profile" },
        { href: "/doctor/verification", label: "Credentials" },
        { href: "/doctor/availability", label: "Availability" },
        { href: "/doctor/review-list", label: "Review list" },
        { href: "/doctor/notifications", label: "Notifications" },
        { href: "/doctor/account", label: "My account" },
      ]}
    >
      {children}
    </DashboardShell>
    </Suspense>
  );
}
