import type { Metadata } from "next";
import { EmailVerificationNotice } from "@/components/account/EmailVerificationNotice";
import { WelcomePanel } from "@/components/account/WelcomePanel";

export const metadata: Metadata = { title: "My dashboard" };

export default function PatientDashboardPage() {
  return (
    <div className="space-y-6">
      <EmailVerificationNotice />
      <WelcomePanel
        heading="My dashboard"
        upcoming={
          <ul className="list-disc space-y-1 pl-5 text-slate-700">
            <li>Upcoming and past appointments (Phase 7)</li>
            <li>Online consultation links and prescriptions (Phase 8)</li>
          </ul>
        }
      />
    </div>
  );
}
