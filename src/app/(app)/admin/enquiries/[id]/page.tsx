import type { Metadata } from "next";
import { Suspense } from "react";
import { EnquiryDetail } from "@/features/rentals/EnquiriesAdmin";

export const metadata: Metadata = { title: "Rental enquiry" };

export default function Page({ params }: PageProps<"/admin/enquiries/[id]">) {
  return (
    <Suspense fallback={<p role="status">Loading…</p>}>
      <Loaded params={params} />
    </Suspense>
  );
}

async function Loaded({ params }: { params: PageProps<"/admin/enquiries/[id]">["params"] }) {
  const { id } = await params;
  return <EnquiryDetail id={id} />;
}
