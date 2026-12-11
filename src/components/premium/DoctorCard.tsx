import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Avatar } from "./Avatar";
import { NextAvailable } from "./NextAvailable";
import { fee, lowestFee, modeLabel, specializationOf, type DemoDoctor, type Mode } from "@/lib/demo/data";

export function DoctorCard({ doctor, mode }: { doctor: DemoDoctor; mode?: Mode }) {
  const matchedService = doctor.services.find((service) => service.mode === mode);
  const profile = `/doctors/${doctor.slug}`;

  return (
    <article className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:p-5">
      <div className="min-w-0">
        <div className="flex items-start gap-3">
          <Avatar initials={doctor.initials} size="md" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <h3 className="text-lg leading-tight font-bold text-brand-navy">
                <Link href={profile} className="hover:text-brand-blue hover:underline">{doctor.name}</Link>
              </h3>
              <span className="inline-flex items-center gap-1 rounded-sm bg-emerald-50 px-1.5 py-0.5 text-xs font-semibold text-emerald-800">
                <Icon name="shield" className="h-3.5 w-3.5" /> Verified
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-600">{specializationOf(doctor.specialization).name} · {doctor.experience_years} years of experience</p>
          </div>
        </div>
        <p className="mt-2 text-sm text-slate-700">{doctor.qualifications}</p>
        <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
          <span>{doctor.languages.join(", ")}</span>
          <span>{doctor.services.map((service) => modeLabel(service.mode)).join(" · ")}</span>
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 sm:flex-col sm:items-end sm:justify-center sm:border-0 sm:pt-0">
        <div className="sm:text-right">
          <p className="text-sm text-slate-600">
            {matchedService ? modeLabel(matchedService.mode) : "From"} <strong className="text-lg text-brand-navy">{fee(matchedService?.fee_minor ?? lowestFee(doctor))}</strong>
          </p>
          <NextAvailable slug={doctor.slug} mode={mode} />
        </div>
        <ButtonLink href={`${profile}${matchedService ? `?mode=${matchedService.mode}` : ""}#book`} size="sm">
          View times <span className="sr-only">for {doctor.name}</span>
        </ButtonLink>
      </div>
    </article>
  );
}
