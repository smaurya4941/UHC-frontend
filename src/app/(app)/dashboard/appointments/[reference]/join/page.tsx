import type { Metadata } from "next";
import { Suspense } from "react";
import { JoinPage } from "@/features/consultation/MeetingLink";
import { LoadingBlock } from "@/features/appointments/ui";

export const metadata: Metadata = { title: "Join consultation" };

async function Join({ params }: { params: PageProps<"/dashboard/appointments/[reference]/join">["params"] }) {
  const { reference } = await params;
  return <JoinPage reference={reference} />;
}

/** UI-PAT-005. */
export default function Page(props: PageProps<"/dashboard/appointments/[reference]/join">) {
  return (
    <Suspense fallback={<LoadingBlock label="Loading…" />}>
      <Join params={props.params} />
    </Suspense>
  );
}
