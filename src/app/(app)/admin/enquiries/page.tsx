import type { Metadata } from "next";
import { Suspense } from "react";
import { EnquiriesList } from "@/features/rentals/EnquiriesAdmin";

export const metadata: Metadata = { title: "Rental enquiries" };

export default function Page() {
  return (
    <Suspense fallback={<p role="status">Loading…</p>}>
      <EnquiriesList />
    </Suspense>
  );
}
