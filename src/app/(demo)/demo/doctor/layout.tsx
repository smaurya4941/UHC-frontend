import type { Metadata } from "next";
import { PortalShell } from "@/features/demo/portal/PortalShell";
import { DOCTOR_ME, DOCTOR_REQUESTS, doctorBySlug } from "@/lib/demo/data";

export const metadata: Metadata = {
  title: { default: "Today", template: "%s · Doctor portal (demo) | UHC" },
  robots: { index: false, follow: false },
};

export default function DoctorDemoLayout({ children }: LayoutProps<"/demo/doctor">) {
  const me = doctorBySlug(DOCTOR_ME)!;
  return (
    <PortalShell
      area="Doctor portal"
      user={{ name: me.name, detail: "General Medicine · Verified", initials: me.initials, tone: me.tone }}
      nav={[
        { href: "/demo/doctor", label: "Today", icon: "activity" },
        { href: "/demo/doctor/appointments", label: "Appointments", icon: "calendar", badge: DOCTOR_REQUESTS.length },
        { href: "/demo/doctor/availability", label: "Availability", icon: "clock" },
        { href: "/demo/doctor/profile", label: "Profile", icon: "user" },
      ]}
    >
      {children}
    </PortalShell>
  );
}
