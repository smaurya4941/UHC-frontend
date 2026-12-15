"use client";

import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { useQuery, useClock } from "./api";
import { dayOf, fee, hourOf, modeLabel, time, ymd } from "./format";
import type { DayCount, Mode, Slot } from "./types";
import { ErrorBlock } from "./ui";

type Service = { mode: Mode; fee_minor: number; duration_minutes: number };

/** Online / In-clinic choice. A doctor with one mode shows no choice at all (Phase 3 UI-PUB-004). */
export function ModeChoice({ services, mode, onChange, location }: { services: Service[]; mode: Mode; onChange: (mode: Mode) => void; location?: string | null }) {
  if (services.length < 2) return null;
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-brand-navy">How would you like to consult?</legend>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {services.map((s) => {
          const on = s.mode === mode;
          return (
            <label key={s.mode} className={`flex cursor-pointer flex-col rounded-lg border-2 p-3 transition-colors ${on ? "border-brand-blue bg-blue-50/60" : "border-slate-200 hover:border-slate-300"}`}>
              <input type="radio" name="mode" value={s.mode} checked={on} onChange={() => onChange(s.mode)} className="sr-only" />
              <span className={`flex items-center gap-2 text-sm font-bold ${on ? "text-brand-blue" : "text-brand-navy"}`}>
                <Icon name={s.mode === "online" ? "video" : "building"} className="h-4 w-4" />
                {modeLabel(s.mode)}
              </span>
              <span className="mt-1 text-xs text-slate-600">
                {fee(s.fee_minor)} · {s.duration_minutes} min
              </span>
              {s.mode === "in_clinic" && location && <span className="mt-1 text-xs text-slate-500">{location}</span>}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

const PARTS: { label: string; icon: IconName; test: (hour: number) => boolean }[] = [
  { label: "Morning", icon: "sun", test: (h) => h < 12 },
  { label: "Afternoon", icon: "coffee", test: (h) => h >= 12 && h < 17 },
  { label: "Evening", icon: "clock", test: (h) => h >= 17 },
];

/**
 * Date strip + time grid for one doctor and mode, from the live API.
 * Free counts come from /availability, times from /slots. Times are always IST. A slot is advisory:
 * it is not held until the booking is sent, and the API re-checks it under a lock.
 */
export function DateTimePicker({
  slug,
  mode,
  selected,
  onSelect,
  refreshKey = 0,
  initialDate,
  preselect,
}: {
  slug: string;
  mode: Mode;
  selected: string | null;
  onSelect: (slot: Slot | null) => void;
  refreshKey?: number;
  /** YYYY-MM-DD to open on (e.g. after "Change time" or "Choose another time"); ignored when that day has no free time. */
  initialDate?: string;
  /** ISO start to select once the times load, if it is still free (restores the patient's choice). */
  preselect?: string;
}) {
  const clock = useClock(60_000);
  const [picked, setPicked] = useState<string | null>(initialDate ?? null);
  const strip = useRef<HTMLDivElement>(null);
  const summary = useQuery<{ data: DayCount[] }>(`/doctors/${encodeURIComponent(slug)}/availability?mode=${mode}&r=${refreshKey}`);
  const days = summary.data?.data;
  const firstFree = days?.find((d) => d.free > 0)?.date;
  const date = picked && days?.some((d) => d.date === picked && d.free > 0) ? picked : (firstFree ?? null);
  const slots = useQuery<{ data: Slot[] }>(date ? `/doctors/${encodeURIComponent(slug)}/slots?date=${date}&mode=${mode}&r=${refreshKey}` : null);
  const restored = useRef(false);
  useEffect(() => {
    if (restored.current || !preselect || !slots.data) return;
    restored.current = true;
    const at = new Date(preselect).getTime();
    const match = slots.data.data.find((s) => new Date(s.start).getTime() === at);
    if (match) onSelect(match);
  }, [slots.data, preselect, onSelect]);
  const minutes = slots.data?.data[0]?.duration_minutes;

  if (summary.error) return <ErrorBlock message="Available dates could not be loaded." onRetry={summary.reload} />;
  if (!days) return <div role="status" aria-label="Loading dates" className="h-56 animate-pulse rounded-lg bg-slate-100" />;
  if (!firstFree) {
    return (
      <p role="status" className="rounded-lg bg-surface p-4 text-sm text-slate-700">
        No appointments are available in the next {days.length} days for this mode. Try the other mode, or check again later.
      </p>
    );
  }
  const today = clock === null ? null : ymd(clock);
  const scroll = (dir: -1 | 1) => strip.current?.scrollBy({ left: dir * 280, behavior: "smooth" });

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-brand-navy">Pick a date <span className="font-normal text-slate-500">(India time)</span></p>
          <div className="hidden gap-1 sm:flex">
            <button type="button" onClick={() => scroll(-1)} aria-label="Earlier dates" className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-300 text-slate-600 hover:border-brand-blue">
              <Icon name="chevronLeft" className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => scroll(1)} aria-label="Later dates" className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-300 text-slate-600 hover:border-brand-blue">
              <Icon name="chevronRight" className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div ref={strip} className="-mx-1 mt-2 flex snap-x gap-2 overflow-x-auto px-1 pb-2">
          {days.map((d) => {
            const on = d.date === date;
            return (
              <button
                key={d.date}
                type="button"
                disabled={d.free === 0}
                aria-pressed={on}
                aria-label={`${dayOf(d.date, { weekday: "long", day: "numeric", month: "long" })}, ${d.free === 0 ? "no free times" : `${d.free} free times`}`}
                onClick={() => {
                  setPicked(d.date);
                  onSelect(null);
                }}
                className={`flex w-[4.25rem] shrink-0 snap-start flex-col items-center rounded-lg border-2 py-2 transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${on ? "border-brand-blue bg-brand-blue text-white" : "border-slate-200 hover:border-brand-blue/60"}`}
              >
                <span className={`text-xs font-semibold ${on ? "text-blue-100" : "text-slate-600"}`}>{d.date === today ? "Today" : dayOf(d.date, { weekday: "short" })}</span>
                <span className="font-display text-xl font-bold">{dayOf(d.date, { day: "numeric" })}</span>
                <span className={`text-[11px] font-semibold ${on ? "text-white" : d.free ? "text-emerald-700" : "text-slate-500"}`}>{d.free ? `${d.free} free` : "No slots"}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-brand-navy">
          Pick a time <span className="font-normal text-slate-500">(IST{minutes ? ` · ${minutes} min` : ""})</span>
          {date && <span className="font-normal text-slate-500"> · {dayOf(date, { weekday: "long", day: "numeric", month: "long" })}</span>}
        </p>
        {slots.error ? (
          <div className="mt-2">
            <ErrorBlock message="Times could not be loaded." onRetry={slots.reload} />
          </div>
        ) : !slots.data ? (
          <div role="status" aria-label="Loading times" className="mt-2 grid grid-cols-3 gap-2">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className="h-10 animate-pulse rounded-md bg-slate-100" />
            ))}
          </div>
        ) : slots.data.data.length === 0 ? (
          <p role="status" className="mt-2 rounded-lg bg-surface p-4 text-sm text-slate-700">
            No free times on this date. Try another date.
          </p>
        ) : (
          <div className="mt-2 space-y-4">
            {PARTS.map((part) => {
              const list = slots.data!.data.filter((s) => part.test(hourOf(s.start)));
              if (!list.length) return null;
              return (
                <div key={part.label}>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                    <Icon name={part.icon} className="h-3.5 w-3.5" /> {part.label}
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {list.map((slot) => {
                      const on = slot.start === selected;
                      return (
                        <button
                          key={slot.start}
                          type="button"
                          aria-pressed={on}
                          onClick={() => onSelect(slot)}
                          className={`min-h-10 rounded-md text-sm font-semibold transition-colors ${on ? "bg-brand-navy text-white" : "bg-blue-50 text-brand-blue hover:bg-blue-100"}`}
                        >
                          {time(slot.start)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
