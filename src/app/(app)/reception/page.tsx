import type { Metadata } from "next";
import { WelcomePanel } from "@/components/account/WelcomePanel";

export const metadata: Metadata = { title: "Reception" };

export default function ReceptionDashboardPage() {
  return (
    <WelcomePanel
      heading="Reception"
      upcoming={
        <ul className="list-disc space-y-1 pl-5 text-slate-700">
          <li>Today&apos;s appointments, check-in and booking for walk-in patients (Phase 7)</li>
          <li>Manual payment recording (Phase 8)</li>
        </ul>
      }
    />
  );
}
