import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { fee, type Doctor } from "@/features/doctors/types";
import { Avatar } from "./Avatar";

function initials(name: string) {
  return name.replace(/^Dr\.?\s+/i, "").split(/\s+/).slice(0, 2).map((word) => word[0]).join("");
}

export function DoctorPreviewGrid({ doctors }: { doctors: Doctor[] }) {
  return (
    <ul className={`grid grid-cols-2 gap-3 sm:gap-5 ${doctors.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
      {doctors.map((doctor) => {
        const modes = new Set(doctor.services.map((service) => service.mode));
        const lowest = Math.min(...doctor.services.map((service) => service.fee_minor));
        return (
          <li key={doctor.slug}>
            <Link href={`/doctors/${encodeURIComponent(doctor.slug)}`} className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white hover:border-brand-blue hover:shadow-md">
              <div className="relative aspect-[5/4] overflow-hidden bg-surface">
                {doctor.photo_url ? (
                  <Image src={doctor.photo_url} alt="" fill unoptimized sizes="(max-width: 639px) 100vw, 300px" className="object-cover object-top transition duration-500 group-hover:scale-[1.03]" />
                ) : (
                  <span className="grid h-full place-items-center"><Avatar initials={initials(doctor.name)} size="xl" /></span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-3 sm:p-4">
                <h3 className="text-base leading-snug font-bold text-brand-navy sm:text-lg">{doctor.name}</h3>
                <p className="text-xs text-slate-600 sm:text-sm">{doctor.specializations.join(", ")} · {doctor.experience_years} yrs</p>
                <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium text-slate-600">
                  {modes.has("online") && <span className="inline-flex items-center gap-1"><Icon name="video" className="h-3.5 w-3.5 text-brand-teal-dark" /> Video</span>}
                  {modes.has("in_clinic") && <span className="inline-flex items-center gap-1"><Icon name="mapPin" className="h-3.5 w-3.5 text-brand-teal-dark" /> UHC Tower</span>}
                </p>
                <div className="mt-auto flex flex-wrap items-end justify-between gap-x-2 gap-y-1 border-t border-slate-100 pt-3">
                  <span className="text-sm text-slate-600">From <strong className="text-base text-brand-navy">{fee(lowest)}</strong></span>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-blue group-hover:underline">
                    Book <Icon name="arrowRight" className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
