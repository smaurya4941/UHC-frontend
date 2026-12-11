"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { doctorBySlug, fee, modeLabel, type Mode } from "@/lib/demo/data";
import { ADVANCE_DAYS, addDays, demoSlots, formatDay, formatTime, istParts, toMinutes } from "@/lib/demo/time";
import { useNow } from "@/lib/demo/useNow";

const DAYS_SHOWN = 14;
const PARTS = [
  { label: "Morning", icon: "sun" as const, test: (m: number) => m < 12 * 60 },
  { label: "Afternoon", icon: "coffee" as const, test: (m: number) => m >= 12 * 60 && m < 17 * 60 },
  { label: "Evening", icon: "clock" as const, test: (m: number) => m >= 17 * 60 },
];

/** Booking card: mode → date → time, then continue to the review step. Times are always IST. */
export function SlotPicker({ slug, initialMode }: { slug: string; initialMode?: Mode }) {
  const doctor = doctorBySlug(slug)!;
  const now = useNow();
  const [mode, setMode] = useState<Mode>(initialMode && doctor.services.some((s) => s.mode === initialMode) ? initialMode : doctor.services[0].mode);
  const [picked, setPicked] = useState<string | null>(null); // ymd
  const [time, setTime] = useState<string | null>(null);

  const service = doctor.services.find((s) => s.mode === mode)!;

  if (now === null) {
    return <div className="h-[520px] animate-pulse rounded-3xl bg-slate-100" aria-label="Loading availability" />;
  }

  const today = istParts(now).ymd;
  const days = Array.from({ length: DAYS_SHOWN }, (_, i) => addDays(today, i)).filter((_, i) => i < ADVANCE_DAYS);
  const counts = Object.fromEntries(days.map((d) => [d, demoSlots(doctor, d, mode, now).filter((s) => !s.taken).length]));
  const date = picked ?? days.find((d) => counts[d] > 0) ?? today;
  const slots = demoSlots(doctor, date, mode, now);
  const choose = (m: Mode) => {
    setMode(m);
    setTime(null);
    setPicked(null);
  };

  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-lift ring-1 ring-slate-200/70">
      <div className="bg-brand-gradient px-6 py-5 text-white">
        <p className="text-sm text-blue-100">Request an appointment</p>
        <p className="font-display text-2xl font-extrabold">
          {fee(service.fee_minor)} <span className="text-base font-semibold text-blue-100">· {service.duration_minutes} min</span>
        </p>
      </div>

      <div className="space-y-6 p-6">
        {/* 1. Mode */}
        <fieldset>
          <legend className="text-xs font-bold tracking-wider text-slate-500 uppercase">1 · Consultation mode</legend>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {doctor.services.map((s) => {
              const on = s.mode === mode;
              return (
                <button
                  key={s.mode}
                  type="button"
                  onClick={() => choose(s.mode)}
                  aria-pressed={on}
                  className={`flex flex-col items-start rounded-2xl border-2 p-3 text-left transition ${on ? "border-brand-blue bg-blue-50/60" : "border-slate-200 hover:border-slate-300"}`}
                >
                  <span className={`flex items-center gap-2 text-sm font-bold ${on ? "text-brand-blue" : "text-ink"}`}>
                    <Icon name={s.mode === "online" ? "video" : "building"} className="h-4 w-4" />
                    {modeLabel(s.mode)}
                  </span>
                  <span className="mt-1 text-xs text-slate-500">
                    {fee(s.fee_minor)} · {s.duration_minutes} min
                  </span>
                </button>
              );
            })}
            {doctor.services.length === 1 && (
              <div className="flex items-center rounded-2xl border-2 border-dashed border-slate-200 p-3 text-xs text-slate-400">
                {doctor.services[0].mode === "online" ? "In-clinic not offered" : "Online not offered"}
              </div>
            )}
          </div>
        </fieldset>

        {/* 2. Date */}
        <fieldset>
          <legend className="text-xs font-bold tracking-wider text-slate-500 uppercase">2 · Date (India time)</legend>
          <div className="-mx-6 mt-3 flex snap-x gap-2 overflow-x-auto px-6 pb-2">
            {days.map((d, i) => {
              const on = d === date;
              const n = counts[d];
              return (
                <button
                  key={d}
                  type="button"
                  disabled={n === 0}
                  onClick={() => {
                    setPicked(d);
                    setTime(null);
                  }}
                  aria-pressed={on}
                  aria-label={`${formatDay(d, { weekday: "long", day: "numeric", month: "long" })}, ${n} free times`}
                  className={`flex w-16 shrink-0 snap-start flex-col items-center rounded-2xl border-2 py-2.5 transition disabled:cursor-not-allowed disabled:opacity-40 ${
                    on ? "border-transparent bg-brand-gradient text-white shadow-glow" : "border-slate-200 hover:border-brand-blue/50"
                  }`}
                >
                  <span className={`text-[11px] font-semibold uppercase ${on ? "text-blue-100" : "text-slate-500"}`}>{i === 0 ? "Today" : formatDay(d, { weekday: "short" })}</span>
                  <span className="font-display text-xl font-extrabold">{formatDay(d, { day: "numeric" })}</span>
                  <span className={`text-[10px] font-semibold ${on ? "text-white" : n ? "text-emerald-600" : "text-slate-400"}`}>{n ? `${n} free` : "Full"}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* 3. Time */}
        <fieldset>
          <legend className="text-xs font-bold tracking-wider text-slate-500 uppercase">3 · Time · {formatDay(date)}</legend>
          {slots.length === 0 ? (
            <p className="mt-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">No times on this date. Pick another day.</p>
          ) : (
            <div className="mt-3 space-y-4">
              {PARTS.map((part) => {
                const list = slots.filter((s) => part.test(toMinutes(s.time)));
                if (!list.length) return null;
                return (
                  <div key={part.label}>
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                      <Icon name={part.icon} className="h-3.5 w-3.5" /> {part.label}
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {list.map((s) => {
                        const on = s.time === time;
                        return (
                          <button
                            key={s.time}
                            type="button"
                            disabled={s.taken}
                            onClick={() => setTime(s.time)}
                            aria-pressed={on}
                            className={`rounded-xl py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-300 disabled:line-through ${
                              on ? "bg-brand-navy text-white shadow-soft" : "bg-blue-50 text-brand-blue hover:bg-blue-100"
                            }`}
                          >
                            {formatTime(s.time)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </fieldset>

        {time ? (
          <Link
            href={`/doctors/${slug}/book?mode=${mode}&date=${date}&time=${time}`}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-gradient py-3.5 font-semibold text-white shadow-glow transition hover:brightness-110"
          >
            Continue · {formatDay(date)}, {formatTime(time)}
            <Icon name="arrowRight" className="h-5 w-5" />
          </Link>
        ) : (
          <p className="rounded-2xl bg-slate-50 py-3.5 text-center text-sm font-medium text-slate-500">Select a time to continue</p>
        )}
        <p className="flex items-start gap-2 text-xs text-slate-500">
          <Icon name="info" className="h-4 w-4 shrink-0" />
          Times shown are free right now but not held until you send your request. The clinic confirms each request.
        </p>
      </div>
    </div>
  );
}
