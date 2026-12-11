import { doctorBySlug, specializationOf, type DemoAppointment } from "@/lib/demo/data";
import { addDays, formatDay, formatTime, fromMinutes, istParts, toMinutes } from "@/lib/demo/time";

/** Resolve a demo appointment (dayOffset relative to today) into display values. */
export function resolveAppointment(a: DemoAppointment, now: number) {
  const doctor = doctorBySlug(a.doctor)!;
  const service = doctor.services.find((s) => s.mode === a.mode) ?? doctor.services[0];
  const ymd = addDays(istParts(now).ymd, a.dayOffset);
  const start = Date.parse(`${ymd}T${a.time}:00+05:30`);
  const end = fromMinutes(toMinutes(a.time) + service.duration_minutes);
  return {
    ...a,
    doctorObj: doctor,
    spec: specializationOf(doctor.specialization),
    service,
    ymd,
    start,
    day: a.dayOffset === 0 ? "Today" : a.dayOffset === 1 ? "Tomorrow" : formatDay(ymd),
    longDay: formatDay(ymd, { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    timeLabel: `${formatTime(a.time)} – ${formatTime(end)}`,
    joinOpensAt: formatTime(fromMinutes(toMinutes(a.time) - 15)),
  };
}
export type ResolvedAppointment = ReturnType<typeof resolveAppointment>;

export function greeting(now: number) {
  const h = Math.floor(istParts(now).minutes / 60);
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export function relativeUntil(ms: number) {
  if (ms <= 0) return "now";
  const mins = Math.round(ms / 60000);
  if (mins < 60) return `in ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `in ${hours} h ${mins % 60} m`;
  const days = Math.round(hours / 24);
  return `in ${days} day${days > 1 ? "s" : ""}`;
}
