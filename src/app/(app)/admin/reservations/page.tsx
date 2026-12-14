import type { Metadata } from "next";
import { Suspense } from "react";
import { ReservationsAdmin } from "@/features/rentals/ReservationsAdmin";

export const metadata: Metadata = { title: "Holds" };

export default function Page() {
  return (
    <Suspense fallback={<p role="status">Loading…</p>}>
      <ReservationsAdmin />
    </Suspense>
  );
}
