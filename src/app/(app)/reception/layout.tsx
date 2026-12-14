import { Suspense } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";

export default function ReceptionLayout({ children }: LayoutProps<"/reception">) {
  return (
    <Suspense fallback={<p className="p-6">Loading…</p>}>
    <DashboardShell roles={["receptionist", "admin"]} title="Reception" nav={[
        { href: "/reception", label: "Today" },
        { href: "/reception/appointments", label: "Appointments" },
        { href: "/reception/book", label: "Book for a patient" },
        { href: "/reception/patients", label: "Patients" },
        { href: "/reception/account", label: "My account" },
      ]}>
      {children}
    </DashboardShell>
    </Suspense>
  );
}
