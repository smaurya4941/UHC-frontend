import type { Metadata } from "next";
import { InfoPage } from "@/components/layout/InfoPage";
import { Alert } from "@/components/ui/Alert";

export const metadata: Metadata = { title: "Rent a Clinic" };

// Replaced by clinic listings in Phase 9 (docs/README.md roadmap).
export default function ClinicsPage() {
  return (
    <InfoPage title="Rent a Clinic" intro="Start your practice in a ready-to-use clinic at UHC, with reception, power backup and shared facilities.">
      <Alert tone="info" title="Coming soon">Clinic listings and rental enquiries are being built (Phase 9).</Alert>
    </InfoPage>
  );
}
