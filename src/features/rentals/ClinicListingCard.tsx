import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { dateOnly } from "./api";
import { ClinicPhoto, PriceLine } from "./PublicClinicSummary";
import type { PublicClinic } from "./types";
import { availabilityText, StatusPill } from "./ui";

export function ClinicListingCard({ clinic, onEnquire }: { clinic: PublicClinic; onEnquire: (clinic: PublicClinic) => void }) {
  const href = `/clinics/${encodeURIComponent(clinic.slug)}`;
  const available = clinic.availability.status === "available";

  return (
    <li className="flex min-w-0 snap-start flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft hover:shadow-md motion-safe:transition-shadow">
      <div className="relative h-40 bg-surface xl:h-44">
        <ClinicPhoto clinic={clinic} sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 240px" />
        <span className="absolute top-3 left-3"><StatusPill status={clinic.availability.status} /></span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-lg leading-snug font-bold text-brand-navy">
          <Link href={href} className="hover:underline">{clinic.title}</Link>
        </h3>
        <p className="mt-1 text-sm text-slate-600">{clinic.floor} · Room {clinic.room_number} · {Number(clinic.area_sqft)} sq ft</p>
        {clinic.availability.available_from && (
          <p className="mt-1 text-sm font-medium text-slate-700">{availabilityText(clinic.availability, dateOnly)}</p>
        )}
        {clinic.specialties.length > 0 && (
          <ul aria-label="Suitable specialities" className="mt-3 flex flex-wrap gap-1.5">
            {clinic.specialties.map(({ slug, name }) => (
              <li key={slug} className="rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-brand-navy">{name}</li>
            ))}
          </ul>
        )}
        {clinic.facilities.length > 0 && (
          <p className="mt-2 text-sm text-slate-600">
            {clinic.facilities.slice(0, 3).map(({ name }) => name).join(" · ")}
            {clinic.facilities.length > 3 && ` · +${clinic.facilities.length - 3} more`}
          </p>
        )}
        <div className="mt-auto pt-4">
          <PriceLine clinic={clinic} />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <Link href={href} aria-label={`View details for ${clinic.title}`} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-blue hover:underline">
              View details <Icon name="arrowRight" className="size-4 shrink-0" />
            </Link>
            <a href="#enquiry" aria-label={`Enquire about ${clinic.title}`} onClick={() => onEnquire(clinic)} className={buttonClasses()}>
              {available ? "Enquire" : "Ask about dates"}
            </a>
          </div>
        </div>
      </div>
    </li>
  );
}
