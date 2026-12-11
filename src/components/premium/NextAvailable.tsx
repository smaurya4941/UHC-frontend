"use client";

import { doctorBySlug, type Mode } from "@/lib/demo/data";
import { formatDay, formatTime, nextAvailable } from "@/lib/demo/time";
import { useNow } from "@/lib/demo/useNow";

/** "Next available: Today, 11:20 AM" chip, computed in the browser in IST. */
export function NextAvailable({ slug, mode, className = "" }: { slug: string; mode?: Mode; className?: string }) {
  const now = useNow();
  const doctor = doctorBySlug(slug);
  if (now === null || !doctor) return <span className={`inline-block h-5 w-40 animate-pulse rounded-full bg-slate-100 ${className}`} />;
  const next = nextAvailable(doctor, now, mode);
  if (!next) return <span className={`text-xs font-medium text-slate-500 ${className}`}>No free times in the next 2 weeks</span>;
  const day = next.isToday ? "Today" : next.isTomorrow ? "Tomorrow" : formatDay(next.ymd);
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold text-brand-teal-dark ${className}`}>
      <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-brand-teal-dark" />
      Next available · {day}, {formatTime(next.time)}
    </span>
  );
}
