import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicClinicDetail } from "@/features/rentals/PublicClinicDetail";

export const metadata: Metadata = { title: "Clinic details", description: "Photos, facilities, availability and rental enquiry for a UHC Tower clinic room." };

async function Detail({ params }: { params: PageProps<"/clinics/[slug]">["params"] }) {
  const { slug } = await params;
  return <PublicClinicDetail slug={slug} />;
}

export default function Page(props: PageProps<"/clinics/[slug]">) {
  return (
    <Suspense fallback={<p role="status" className="mx-auto max-w-7xl px-5 py-16 text-slate-600">Loading clinic…</p>}>
      <Detail params={props.params} />
    </Suspense>
  );
}
