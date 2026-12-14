import type { Metadata } from "next";
import { Suspense } from "react";
import { InventoryAdmin } from "@/features/rentals/InventoryAdmin";

export const metadata: Metadata = { title: "Buildings and facilities" };

export default function Page() {
  return (
    <Suspense fallback={<p role="status">Loading…</p>}>
      <InventoryAdmin />
    </Suspense>
  );
}
