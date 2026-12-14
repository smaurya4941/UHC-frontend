import type { Metadata } from "next";
import { Suspense } from "react";
import { AppointmentDetail } from "@/features/appointments/AppointmentDetail";
import { LoadingBlock } from "@/features/appointments/ui";

export const metadata: Metadata = { title: "Appointment" };

async function Detail({ params }: { params: PageProps<"/admin/appointments/[reference]">["params"] }) {
  const { reference } = await params;
  return <AppointmentDetail reference={reference} audience="staff" base="/admin" />;
}

export default function Page(props: PageProps<"/admin/appointments/[reference]">) {
  return (
    <Suspense fallback={<LoadingBlock label="Loading appointment…" />}>
      <Detail params={props.params} />
    </Suspense>
  );
}
