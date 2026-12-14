import type { Metadata } from "next";
import { Suspense } from "react";
import { VisitsAdmin } from "@/features/rentals/VisitsAdmin";

export const metadata: Metadata = { title: "Visits" };

export default function Page() {
  return (
    <Suspense fallback={<p role="status">Loading…</p>}>
      <VisitsAdmin />
    </Suspense>
  );
}
