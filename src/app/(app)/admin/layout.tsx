import { DashboardShell } from "@/components/layout/DashboardShell";
import { Suspense } from "react";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<p>Loading administration…</p>}>
      <DashboardShell
        roles={["admin"]}
        title="Admin"
        nav={[
          { href: "/admin", label: "Overview" },
          { href: "/admin/doctors", label: "Doctors" },
          { href: "/admin/verification", label: "Verification queue" },
          { href: "/admin/specializations", label: "Specializations" },
          { href: "/admin/patients", label: "Patients" },
          { href: "/admin/staff", label: "Staff and roles" },
          { href: "/admin/account", label: "My account" },
        ]}
      >
        {children}
      </DashboardShell>
    </Suspense>
  );
}
