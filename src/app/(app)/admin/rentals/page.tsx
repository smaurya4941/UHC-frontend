import type { Metadata } from "next";
import { Suspense } from "react";
import { RentalOverview } from "@/features/rentals/RentalOverview";

export const metadata: Metadata = { title: "Rent a Clinic" };

export default function Page() {
  return (
    <Suspense fallback={<p role="status">Loading…</p>}>
      <RentalOverview />
    </Suspense>
  );
}
