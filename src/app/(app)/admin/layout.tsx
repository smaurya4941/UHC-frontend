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
          { href: "/admin/appointments", label: "Appointments" },
          { href: "/admin/book", label: "Book for a patient" },
          { href: "/admin/doctors", label: "Doctors" },
          { href: "/admin/verification", label: "Verification queue" },
          { href: "/admin/specializations", label: "Specializations" },
          { href: "/admin/patients", label: "Patients" },
          { href: "/admin/staff", label: "Staff and roles" },
          { href: "/admin/rentals", label: "Rent a Clinic: overview" },
          { href: "/admin/clinics", label: "Rental clinics" },
          { href: "/admin/inventory", label: "Buildings and facilities" },
          { href: "/admin/enquiries", label: "Rental enquiries" },
          { href: "/admin/visits", label: "Rental visits" },
          { href: "/admin/tenants", label: "Tenants" },
          { href: "/admin/reservations", label: "Clinic holds" },
          { href: "/admin/allocations", label: "Tenancies" },
          { href: "/admin/testimonials", label: "Testimonials" },
          { href: "/admin/settings", label: "Settings" },
          { href: "/admin/audit", label: "Audit log" },
          { href: "/admin/account", label: "My account" },
        ]}
      >
        {children}
      </DashboardShell>
    </Suspense>
  );
}
