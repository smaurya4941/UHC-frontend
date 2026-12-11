import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Avatar } from "./Avatar";
import { NextAvailable } from "./NextAvailable";
import { TONES, fee, lowestFee, modeLabel, specializationOf, type DemoDoctor } from "@/lib/demo/data";

export function DoctorCard({ doctor, compact = false }: { doctor: DemoDoctor; compact?: boolean }) {
  const spec = specializationOf(doctor.specialization);
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className={`absolute inset-x-0 top-0 h-24 bg-gradient-to-br opacity-[0.12] ${TONES[doctor.tone].grad}`} />
      <div className="relative flex items-start justify-between gap-3">
        <Avatar initials={doctor.initials} tone={doctor.tone} size="lg" className="ring-4 ring-white" />
        <span className="relative z-10 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-700 shadow-soft" title="Registration and qualifications checked by UHC">
          <Icon name="shield" className="h-3.5 w-3.5" strokeWidth={2.2} />
          Verified
        </span>
      </div>
      <div className="relative mt-4">
        <h3 className="text-lg leading-snug font-bold text-ink">
          <Link href={`/doctors/${doctor.slug}`} className="after:absolute after:inset-0">
            {doctor.name}
          </Link>
        </h3>
        <p className={`mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${TONES[spec.tone].soft}`}>
          <Icon name={spec.icon} className="h-3.5 w-3.5" />
          {spec.name}
        </p>
        <p className="mt-1.5 line-clamp-1 text-sm text-slate-500">{doctor.qualifications}</p>
      </div>

      <dl className="relative mt-5 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-2xl bg-slate-50 px-3 py-2">
          <dt className="text-xs text-slate-500">Experience</dt>
          <dd className="font-semibold text-ink">{doctor.experience_years} years</dd>
        </div>
        <div className="rounded-2xl bg-slate-50 px-3 py-2">
          <dt className="text-xs text-slate-500">Consultation from</dt>
          <dd className="font-semibold text-ink">{fee(lowestFee(doctor))}</dd>
        </div>
      </dl>

      {!compact && (
        <p className="relative mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
          <span className="inline-flex items-center gap-1">
            <Icon name="globe" className="h-4 w-4 text-slate-400" />
            {doctor.languages.join(", ")}
          </span>
        </p>
      )}

      <div className="relative mt-4 mb-5 flex flex-wrap gap-2">
        {doctor.services.map((s) => (
          <span key={s.mode} className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700">
            <Icon name={s.mode === "online" ? "video" : "building"} className="h-3.5 w-3.5 text-brand-blue" />
            {modeLabel(s.mode)}
          </span>
        ))}
      </div>

      <div className="relative mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <NextAvailable slug={doctor.slug} />
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-brand-navy transition-all group-hover:bg-brand-blue group-hover:text-white">
          <Icon name="arrowRight" className="h-4 w-4" />
        </span>
      </div>
    </article>
  );
}
