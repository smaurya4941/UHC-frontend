import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/ui/Icon";
import { fee, type Doctor } from "@/features/doctors/types";
import { Avatar } from "./Avatar";

function initials(name: string) {
  return name.replace(/^Dr\.?\s+/i, "").split(/\s+/).slice(0, 2).map((word) => word[0]).join("");
}

export type NextSlot = { start: string; mode: "online" | "in_clinic" } | null;

/** "Today, 4:30 pm" / "Tomorrow, 10:00 am" / "Fri 19 Dec, 9:30 am" in the clinic's time zone. */
function nextSlotLabel(slot: NonNullable<NextSlot>) {
  const zone = "Asia/Kolkata";
  const day = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: zone });
  const start = new Date(slot.start);
  const now = new Date();
  const time = start.toLocaleTimeString("en-IN", { timeZone: zone, hour: "numeric", minute: "2-digit", hour12: true }).replace(/\s?(am|pm)/i, (m) => ` ${m.trim().toLowerCase()}`);
  if (day(start) === day(now)) return `Today, ${time}`;
  if (day(start) === day(new Date(now.getTime() + 86_400_000))) return `Tomorrow, ${time}`;
  return `${start.toLocaleDateString("en-IN", { timeZone: zone, weekday: "short", day: "numeric", month: "short" })}, ${time}`;
}

async function NextSlotLine({ slots, slug }: { slots: Promise<Record<string, NextSlot>>; slug: string }) {
  const slot = (await slots)[slug];
  if (!slot) return null;
  return (
    <p className="mt-3 mb-3 flex items-center gap-1.5 text-xs font-semibold text-brand-teal-dark sm:text-sm">
      <Icon name="clock" className="h-4 w-4 shrink-0" /> Next: {nextSlotLabel(slot)}
    </p>
  );
}

export function DoctorPreviewGrid({ doctors, nextSlots }: { doctors: Doctor[]; nextSlots?: Promise<Record<string, NextSlot>> }) {
  return (
    <ul className={`grid grid-cols-2 gap-3 sm:gap-5 ${doctors.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
      {doctors.map((doctor) => {
        const modes = new Set(doctor.services.map((service) => service.mode));
        const lowest = Math.min(...doctor.services.map((service) => service.fee_minor));
        return (
          <li key={doctor.slug}>
            <Link href={`/doctors/${encodeURIComponent(doctor.slug)}`} className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-soft hover:shadow-md motion-safe:transition-shadow">
              <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                {doctor.photo_url ? (
                  <Image src={doctor.photo_url} alt="" fill unoptimized sizes="(max-width: 639px) 100vw, 300px" className="object-cover object-[50%_18%] transition duration-500 group-hover:scale-[1.03]" />
                ) : (
                  <span className="grid h-full place-items-center"><Avatar initials={initials(doctor.name)} size="xl" /></span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-3 sm:p-4">
                <h3 className="text-base leading-snug font-bold text-brand-navy sm:text-lg">{doctor.name}</h3>
                <p className="text-xs text-slate-600 sm:text-sm">{doctor.specializations.join(", ")} · {doctor.experience_years} yrs</p>
                <p className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-slate-700 sm:text-[0.8125rem]">
                  {modes.has("online") && <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1"><Icon name="video" className="h-4 w-4 text-brand-teal-dark" /> Video</span>}
                  {modes.has("in_clinic") && <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1"><Icon name="mapPin" className="h-4 w-4 text-brand-teal-dark" /> In-clinic</span>}
                </p>
                {nextSlots && (
                  <Suspense fallback={null}>
                    <NextSlotLine slots={nextSlots} slug={doctor.slug} />
                  </Suspense>
                )}
                <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
                  <span className="text-sm text-slate-600">From <strong className="text-base text-brand-navy">{fee(lowest)}</strong></span>
                  <span className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-brand-blue px-3.5 text-sm font-semibold text-white group-hover:bg-brand-blue-dark">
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
