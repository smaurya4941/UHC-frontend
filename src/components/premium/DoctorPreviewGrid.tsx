import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { fee, lowestFee, specializationOf, type DemoDoctor } from "@/lib/demo/data";

export function DoctorPreviewGrid({ doctors }: { doctors: DemoDoctor[] }) {
  return (
    <ul className={`grid gap-3 sm:grid-cols-2 ${doctors.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
      {doctors.map((doctor) => (
        <li key={doctor.slug}>
          <Link href={`/doctors/${doctor.slug}`} className="group flex h-full flex-col rounded-lg border border-slate-200 p-4 hover:border-brand-blue hover:bg-surface">
            <div className="flex items-start gap-3">
              <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#eaf2f9] text-sm font-semibold text-brand-blue">
                {doctor.initials}
              </span>
              <div>
                <h3 className="text-base leading-snug font-bold text-brand-navy">{doctor.name}</h3>
                <p className="text-sm text-slate-600">{specializationOf(doctor.specialization).name}</p>
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-600">{doctor.experience_years} years of experience · From {fee(lowestFee(doctor))}</p>
            <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-semibold text-brand-blue group-hover:underline">
              View profile <Icon name="arrowRight" className="h-4 w-4" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
