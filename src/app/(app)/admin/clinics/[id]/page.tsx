import type { Metadata } from "next";
import { Suspense } from "react";
import { ClinicEditor } from "@/features/rentals/ClinicEditor";

export const metadata: Metadata = { title: "Edit clinic" };

export default function Page({ params }: PageProps<"/admin/clinics/[id]">) {
  return (
    <Suspense fallback={<p role="status">Loading…</p>}>
      <Loaded params={params} />
    </Suspense>
  );
}

async function Loaded({ params }: { params: PageProps<"/admin/clinics/[id]">["params"] }) {
  const { id } = await params;
  return <ClinicEditor id={id} />;
}
