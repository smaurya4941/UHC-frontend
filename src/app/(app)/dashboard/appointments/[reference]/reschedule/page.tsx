import type { Metadata } from "next";
import { Suspense } from "react";
import { RescheduleRequestPage } from "@/features/appointments/PatientPages";
import { LoadingBlock } from "@/features/appointments/ui";

export const metadata: Metadata = { title: "Request a new time" };

async function Form({ params }: { params: PageProps<"/dashboard/appointments/[reference]/reschedule">["params"] }) {
  const { reference } = await params;
  return <RescheduleRequestPage reference={reference} />;
}

export default function Page(props: PageProps<"/dashboard/appointments/[reference]/reschedule">) {
  return (
    <Suspense fallback={<LoadingBlock label="Loading…" />}>
      <Form params={props.params} />
    </Suspense>
  );
}
