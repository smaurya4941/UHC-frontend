import { DashboardShell } from "@/components/layout/DashboardShell";

export default function DoctorLayout({ children }: LayoutProps<"/doctor">) {
  return (
    <DashboardShell
      roles={["doctor"]}
      title="Doctor"
      nav={[
        { href: "/doctor", label: "Checklist" },
        { href: "/doctor/profile", label: "Professional profile" },
        { href: "/doctor/verification", label: "Credentials" },
        { href: "/doctor/availability", label: "Availability" },
        { href: "/doctor/review-list", label: "Review list" },
        { href: "/doctor/account", label: "My account" },
      ]}
    >
      {children}
    </DashboardShell>
  );
}
