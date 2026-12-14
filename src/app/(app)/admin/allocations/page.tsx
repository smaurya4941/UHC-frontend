import type { Metadata } from "next";
import { Suspense } from "react";
import { AllocationsAdmin } from "@/features/rentals/AllocationsAdmin";

export const metadata: Metadata = { title: "Tenancies" };

export default function Page() {
  return (
    <Suspense fallback={<p role="status">Loading…</p>}>
      <AllocationsAdmin />
    </Suspense>
  );
}
