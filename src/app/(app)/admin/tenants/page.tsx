import type { Metadata } from "next";
import { Suspense } from "react";
import { TenantsAdmin } from "@/features/rentals/TenantsAdmin";

export const metadata: Metadata = { title: "Tenants" };

export default function Page() {
  return (
    <Suspense fallback={<p role="status">Loading…</p>}>
      <TenantsAdmin />
    </Suspense>
  );
}
