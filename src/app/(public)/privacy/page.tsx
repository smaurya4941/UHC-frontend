import type { Metadata } from "next";
import { InfoPage } from "@/components/layout/InfoPage";
import { Alert } from "@/components/ui/Alert";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <InfoPage title="Privacy policy">
      <Alert tone="warning" title="Draft">
        The final privacy notice must be prepared and reviewed by a qualified professional (DPDP Act and Rules 2025)
        before public launch. It is a launch blocker in Phase 12.
      </Alert>
      <p>UHC collects only the personal information needed to provide consultations and respond to clinic rental enquiries.</p>
    </InfoPage>
  );
}
