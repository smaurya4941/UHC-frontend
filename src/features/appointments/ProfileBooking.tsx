"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { dateLong, fee, modeLabel, range } from "./format";
import { DateTimePicker, ModeChoice } from "./SlotPicker";
import type { Mode, Slot } from "./types";

type Props = {
  slug: string;
  doctorName: string;
  services: { mode: Mode; fee_minor: number; duration_minutes: number }[];
  location: string | null;
  initialMode?: string;
  /** From `?date=` and `?start=` when the patient comes back from the review screen. */
  initialDate?: string;
  initialStart?: string;
};

/** The booking card on a doctor's public profile: mode → date → time → Continue (Phase 3 UI-PUB-004). */
export function ProfileBooking({ slug, doctorName, services, location, initialMode, initialDate, initialStart }: Props) {
  const [mode, setMode] = useState<Mode>(services.find((s) => s.mode === initialMode)?.mode ?? services[0].mode);
  const [slot, setSlot] = useState<Slot | null>(null);
  const service = services.find((s) => s.mode === mode) ?? services[0];

  return (
    <section aria-labelledby="availability-title" className="overflow-hidden rounded-lg bg-white ring-1 ring-slate-200/70">
      <div className="bg-brand-blue px-6 py-5 text-white">
        <h2 id="availability-title" className="text-xl font-bold">
          Book an appointment
        </h2>
        <p className="mt-1 text-sm text-blue-100">
          {fee(service.fee_minor)} · {service.duration_minutes} min · {modeLabel(mode)}
        </p>
        <p className="mt-3 text-xs font-semibold tracking-wide text-blue-100 uppercase">Steps 1–2 of 4 · Mode, date and time</p>
      </div>
      <div className="space-y-6 p-5 sm:p-6">
        <ModeChoice
          services={services}
          mode={mode}
          location={location}
          onChange={(next) => {
            setMode(next);
            setSlot(null);
          }}
        />
        <DateTimePicker
          key={mode}
          slug={slug}
          mode={mode}
          selected={slot?.start ?? null}
          onSelect={setSlot}
          initialDate={initialDate && /^\d{4}-\d{2}-\d{2}$/.test(initialDate) ? initialDate : undefined}
          preselect={mode === initialMode ? initialStart : undefined}
        />

        {slot ? (
          <div className="space-y-3 rounded-lg bg-surface p-4">
            <p className="text-sm font-semibold text-brand-navy">{dateLong(slot.start)}</p>
            <p className="text-sm text-slate-700">
              {range(slot.start, slot.end)} · {modeLabel(mode)} with {doctorName} · {fee(slot.fee_minor)}
            </p>
            <Link
              href={`/doctors/${encodeURIComponent(slug)}/book?mode=${mode}&start=${encodeURIComponent(slot.start)}`}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-blue px-6 font-semibold text-white hover:bg-brand-blue-dark"
            >
              Continue <Icon name="arrowRight" className="h-5 w-5" />
            </Link>
          </div>
        ) : (
          <p className="rounded-lg bg-surface py-3 text-center text-sm font-medium text-slate-600">Choose a time to continue</p>
        )}
        <p className="flex items-start gap-2 text-sm text-slate-600">
          <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
          Your request will be reviewed and confirmed by the clinic. You will be notified. Times are not held until you send the request.
        </p>
      </div>
    </section>
  );
}
