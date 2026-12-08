import type { Metadata } from "next";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata: Metadata = { title: "About UHC" };

export default function AboutPage() {
  return (
    <InfoPage title="About Unified Health Clinics" intro="Complete Care. Connected.">
      <p>
        Unified Health Clinics brings many medical specialists together in one building. Patients can find verified
        doctors and consult them online or in person. Doctors can start or grow their practice in ready-to-use clinic
        spaces with shared facilities.
      </p>
      <p className="text-sm text-slate-500">Final content will be provided by UHC management.</p>
    </InfoPage>
  );
}
