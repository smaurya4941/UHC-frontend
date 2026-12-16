import type { Metadata } from "next";
import { Suspense } from "react";
import { SettingsAdmin } from "@/features/admin/SettingsAdmin";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return (
    <Suspense fallback={<p role="status">Loading…</p>}>
      <SettingsAdmin />
    </Suspense>
  );
}
