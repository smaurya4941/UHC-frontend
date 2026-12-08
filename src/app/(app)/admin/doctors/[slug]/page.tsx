import { Suspense } from "react";
import { DoctorWorkspace } from "@/features/doctors/DoctorWorkspace";
async function Detail({ params }: PageProps<"/admin/doctors/[slug]">) {
  return <DoctorWorkspace slug={(await params).slug} />;
}
export default function Page(props: PageProps<"/admin/doctors/[slug]">) {
  return (
    <Suspense fallback={<p>Loading doctor…</p>}>
      <Detail {...props} />
    </Suspense>
  );
}
