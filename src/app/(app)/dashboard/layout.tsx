import { DashboardShell } from "@/components/layout/DashboardShell";

export default function PatientLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <DashboardShell roles={["patient"]} title="Patient" nav={[{ href: "/dashboard", label: "Overview" }, { href: "/dashboard/account", label: "My account" }]}>
      {children}
    </DashboardShell>
  );
}
