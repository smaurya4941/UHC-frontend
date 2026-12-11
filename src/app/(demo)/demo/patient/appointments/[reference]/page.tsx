import type { Metadata } from "next";
import { Suspense } from "react";
import { AppointmentDetail } from "@/features/demo/portal/AppointmentDetail";
import { PATIENT_APPOINTMENTS } from "@/lib/demo/data";

export const metadata: Metadata = { title: "Appointment" };

export function generateStaticParams() {
  return PATIENT_APPOINTMENTS.map((a) => ({ reference: a.reference }));
}

async function Detail({ params }: PageProps<"/demo/patient/appointments/[reference]">) {
  const { reference } = await params;
  return <AppointmentDetail reference={reference} />;
}

export default function AppointmentPage(props: PageProps<"/demo/patient/appointments/[reference]">) {
  return (
    <Suspense fallback={<div className="h-[70vh] animate-pulse rounded-3xl bg-slate-100" />}>
      <Detail {...props} />
    </Suspense>
  );
}
