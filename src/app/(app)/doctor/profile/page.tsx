import { Suspense } from "react";
import { DoctorWorkspace, type ProfileTab } from "@/features/doctors/DoctorWorkspace";
import { LoadingBlock } from "@/features/appointments/ui";

const TABS: ProfileTab[] = ["public", "consultation", "preview"];

async function Profile({ searchParams }: { searchParams: PageProps<"/doctor/profile">["searchParams"] }) {
  const { tab } = await searchParams;
  const first = TABS.find((t) => t === tab) ?? "public";
  return <DoctorWorkspace view="profile" tab={first} />;
}

/** UI-DOC-007. `?tab=consultation` opens a tab directly (used by the onboarding checklist). */
export default function Page(props: PageProps<"/doctor/profile">) {
  return (
    <Suspense fallback={<LoadingBlock label="Loading profile…" />}>
      <Profile searchParams={props.searchParams} />
    </Suspense>
  );
}
