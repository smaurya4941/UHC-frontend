import type { Metadata } from "next";
import { Suspense } from "react";
import { TestimonialsAdmin } from "@/features/admin/TestimonialsAdmin";

export const metadata: Metadata = { title: "Testimonials" };

export default function Page() {
  return (
    <Suspense fallback={<p role="status">Loading…</p>}>
      <TestimonialsAdmin />
    </Suspense>
  );
}
