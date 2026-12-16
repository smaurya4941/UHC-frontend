import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminOverview } from "@/features/admin/AdminOverview";

export const metadata: Metadata = { title: "Admin overview" };

export default function Page() {
  return (
    <Suspense fallback={<p role="status">Loading…</p>}>
      <AdminOverview />
    </Suspense>
  );
}
