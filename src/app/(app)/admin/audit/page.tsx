import type { Metadata } from "next";
import { Suspense } from "react";
import { AuditAdmin } from "@/features/admin/AuditAdmin";

export const metadata: Metadata = { title: "Audit log" };

export default function Page() {
  return (
    <Suspense fallback={<p role="status">Loading…</p>}>
      <AuditAdmin />
    </Suspense>
  );
}
