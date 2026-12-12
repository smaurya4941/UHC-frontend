import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { fee, type Doctor } from "@/features/doctors/types";
import { DoctorAvatar } from "./Avatar";

export function DoctorPreviewGrid({ doctors }: { doctors: Doctor[] }) {
  return (
    <ul className={`grid gap-3 sm:grid-cols-2 ${doctors.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
      {doctors.map((doctor) => (
        <li key={doctor.slug}>
          <Link href={`/doctors/${encodeURIComponent(doctor.slug)}`} className="group flex h-full flex-col rounded-lg border border-slate-200 p-4 hover:border-brand-blue hover:bg-surface">
            <div className="flex items-start gap-3">
              <DoctorAvatar name={doctor.name} photo={doctor.photo_url} size="sm" />
              <div>
                <h3 className="text-base leading-snug font-bold text-brand-navy">{doctor.name}</h3>
                <p className="text-sm text-slate-600">{doctor.specializations.join(", ")}</p>
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-600">{doctor.experience_years} years of experience · From {fee(Math.min(...doctor.services.map((service) => service.fee_minor)))}</p>
            <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-semibold text-brand-blue group-hover:underline">
              View profile <Icon name="arrowRight" className="h-4 w-4" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
