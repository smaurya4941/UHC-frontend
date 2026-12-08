import type { Metadata } from "next";
import { InfoPage } from "@/components/layout/InfoPage";
import { Alert } from "@/components/ui/Alert";

export const metadata: Metadata = { title: "Terms & conditions" };

export default function TermsPage() {
  return (
    <InfoPage title="Terms & conditions">
      <Alert tone="warning" title="Draft">Final terms will be provided by UHC management after legal review (launch blocker in Phase 12).</Alert>
      <p>Appointment booking on this website is not an emergency service. In an emergency call 112.</p>
    </InfoPage>
  );
}
