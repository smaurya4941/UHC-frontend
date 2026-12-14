import type { Metadata } from "next";
import { Suspense } from "react";
import { ClinicsAdmin } from "@/features/rentals/ClinicsAdmin";

export const metadata: Metadata = { title: "Clinics" };

export default function Page() {
  return (
    <Suspense fallback={<p role="status">Loading…</p>}>
      <ClinicsAdmin />
    </Suspense>
  );
}
