import { DoctorToday } from "@/features/appointments/DoctorPages";
import { DoctorWorkspace } from "@/features/doctors/DoctorWorkspace";

export default function Page() {
  return (
    <div className="space-y-8">
      <DoctorToday />
      <DoctorWorkspace />
    </div>
  );
}
