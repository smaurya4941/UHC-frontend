"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { DOCTOR_ME, doctorBySlug, type Mode } from "@/lib/demo/data";
import { addDays, formatDay, formatTime, istParts } from "@/lib/demo/time";
import { useNow } from "@/lib/demo/useNow";
import { Panel, PortalHeading } from "./PortalShell";

type Interval = { id: number; start: string; end: string; modes: Mode[] };
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function initialWeek(): Interval[][] {
  const me = doctorBySlug(DOCTOR_ME)!;
  let id = 0;
  return DAYS.map((_, i) =>
    me.schedule
      .filter((b) => b.weekdays.includes(i + 1))
      .map((b) => ({ id: id++, start: b.start, end: b.end, modes: [...b.modes] }))
      .sort((a, b) => a.start.localeCompare(b.start)),
  );
}

/** Same rules as the backend: end after start, no overlap (both modes share capacity), at least one mode. */
function problems(list: Interval[]) {
  const sorted = [...list].sort((a, b) => a.start.localeCompare(b.start));
  const errors: Record<number, string> = {};
  sorted.forEach((iv, i) => {
    if (iv.end <= iv.start) errors[iv.id] = "End must be after start";
    else if (!iv.modes.length) errors[iv.id] = "Choose at least one mode";
    else if (i > 0 && iv.start < sorted[i - 1].end) errors[iv.id] = "Overlaps another interval";
  });
  return errors;
}

type Leave = { date: string; kind: "full" | "partial"; from?: string; to?: string; note: string };

export function DoctorAvailability() {
  const now = useNow();
  const [week, setWeek] = useState(initialWeek);
  const [open, setOpen] = useState(0);
  const [saved, setSaved] = useState<"idle" | "saving" | "saved">("idle");
  const [leaves, setLeaves] = useState<Leave[] | null>(null);
  const [kind, setKind] = useState<"full" | "partial">("full");
  if (now === null) return <div className="h-[70vh] animate-pulse rounded-3xl bg-slate-100" />;

  const today = istParts(now).ymd;
  const leaveList = leaves ?? [
    { date: addDays(today, 9), kind: "full" as const, note: "Medical conference" },
    { date: addDays(today, 16), kind: "partial" as const, from: "09:00", to: "11:00", note: "Personal" },
  ];
  const allErrors = week.map(problems);
  const hasErrors = allErrors.some((e) => Object.keys(e).length > 0);
  const totalHours = week.flat().reduce((sum, iv) => {
    const [h1, m1] = iv.start.split(":").map(Number);
    const [h2, m2] = iv.end.split(":").map(Number);
    return sum + Math.max(0, h2 * 60 + m2 - h1 * 60 - m1) / 60;
  }, 0);

  const update = (day: number, fn: (list: Interval[]) => Interval[]) => {
    setSaved("idle");
    setWeek((w) => w.map((list, i) => (i === day ? fn(list) : list)));
  };
  const save = () => {
    setSaved("saving");
    window.setTimeout(() => setSaved("saved"), 800);
  };
  const addLeave = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const date = String(f.get("date"));
    if (!date) return;
    setLeaves([...leaveList, { date, kind, from: String(f.get("from") || ""), to: String(f.get("to") || ""), note: String(f.get("note") || "") }].sort((a, b) => a.date.localeCompare(b.date)));
    e.currentTarget.reset();
  };

  return (
    <>
      <PortalHeading
        title="Availability"
        subtitle="Weekly hours in India Standard Time. Patients see free slots based on these hours and your slot duration (20 min)."
        action={
          <button
            onClick={save}
            disabled={hasErrors || saved === "saving"}
            className="inline-flex items-center gap-2 self-start rounded-xl bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-glow disabled:opacity-50"
          >
            {saved === "saving" ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Icon name="check" className="h-4 w-4" />}
            {saved === "saved" ? "Saved" : "Save schedule"}
          </button>
        }
      />

      {saved === "saved" && (
        <p role="status" className="mb-4 flex items-center gap-2 rounded-2xl bg-emerald-50 p-4 text-sm font-medium text-emerald-800 ring-1 ring-emerald-200">
          <Icon name="check" className="h-5 w-5" /> Schedule saved. New slots are visible to patients immediately.
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel title="Weekly hours" action={<span className="text-sm font-semibold text-slate-500">{totalHours} h / week</span>}>
          <ul className="space-y-2">
            {DAYS.map((day, d) => {
              const list = week[d];
              const errors = allErrors[d];
              const isOpen = open === d;
              return (
                <li key={day} className={`rounded-2xl ring-1 transition ${isOpen ? "bg-slate-50/60 ring-brand-blue/30" : "ring-slate-200"}`}>
                  <button type="button" onClick={() => setOpen(isOpen ? -1 : d)} aria-expanded={isOpen} className="flex w-full items-center gap-4 p-4 text-left">
                    <span className="w-28 font-bold text-ink">{day}</span>
                    <span className="flex flex-1 flex-wrap gap-1.5">
                      {list.length ? (
                        list.map((iv) => (
                          <span key={iv.id} className={`rounded-full px-2.5 py-1 text-xs font-semibold ${errors[iv.id] ? "bg-rose-100 text-rose-700" : "bg-blue-50 text-brand-blue"}`}>
                            {formatTime(iv.start)}–{formatTime(iv.end)}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm text-slate-400">Closed</span>
                      )}
                    </span>
                    <Icon name="chevronDown" className={`h-5 w-5 text-slate-400 transition ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  {isOpen && (
                    <div className="space-y-3 px-4 pb-4">
                      {list.map((iv) => (
                        <div key={iv.id} className="rounded-2xl bg-white p-3 ring-1 ring-slate-200">
                          <div className="flex flex-wrap items-end gap-3">
                            {(["start", "end"] as const).map((k) => (
                              <label key={k} className="text-xs font-semibold text-slate-500">
                                {k === "start" ? "From" : "Until"}
                                <input
                                  type="time"
                                  value={iv[k]}
                                  step={300}
                                  onChange={(e) => update(d, (l) => l.map((x) => (x.id === iv.id ? { ...x, [k]: e.target.value } : x)))}
                                  className="mt-1 block rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-ink outline-none focus:border-brand-blue"
                                />
                              </label>
                            ))}
                            <div className="flex gap-1.5">
                              {(["online", "in_clinic"] as const).map((m) => {
                                const on = iv.modes.includes(m);
                                return (
                                  <button
                                    key={m}
                                    type="button"
                                    aria-pressed={on}
                                    onClick={() => update(d, (l) => l.map((x) => (x.id === iv.id ? { ...x, modes: on ? x.modes.filter((y) => y !== m) : [...x.modes, m] } : x)))}
                                    className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold ring-1 transition ${on ? (m === "online" ? "bg-violet-50 text-violet-700 ring-violet-200" : "bg-teal-50 text-teal-700 ring-teal-200") : "text-slate-400 ring-slate-200"}`}
                                  >
                                    <Icon name={m === "online" ? "video" : "building"} className="h-3.5 w-3.5" />
                                    {m === "online" ? "Online" : "In-clinic"}
                                  </button>
                                );
                              })}
                            </div>
                            <button type="button" onClick={() => update(d, (l) => l.filter((x) => x.id !== iv.id))} className="ml-auto rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Remove interval">
                              <Icon name="trash" className="h-4 w-4" />
                            </button>
                          </div>
                          {errors[iv.id] && (
                            <p role="alert" className="mt-2 text-xs font-semibold text-rose-600">
                              {errors[iv.id]}
                            </p>
                          )}
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => update(d, (l) => [...l, { id: Date.now(), start: l.length ? l[l.length - 1].end : "09:00", end: l.length ? "20:00" : "13:00", modes: ["online", "in_clinic"] }])}
                        className="inline-flex items-center gap-1.5 rounded-xl border-2 border-dashed border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 hover:border-brand-blue hover:text-brand-blue"
                      >
                        <Icon name="plus" className="h-4 w-4" /> Add interval
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-4 flex items-start gap-2 text-xs text-slate-500">
            <Icon name="info" className="h-4 w-4 shrink-0" /> Gaps between intervals are breaks. Online and in-clinic share your time, so intervals can&apos;t overlap. Existing appointments are never cancelled automatically.
          </p>
        </Panel>

        <div className="space-y-6">
          <Panel title="Leave & exceptions">
            <ul className="space-y-2">
              {leaveList.map((l) => (
                <li key={l.date + l.note} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
                  <span className="flex w-12 shrink-0 flex-col items-center rounded-xl bg-white py-1.5 shadow-soft">
                    <span className="text-[10px] font-bold text-rose-500 uppercase">{formatDay(l.date, { month: "short" })}</span>
                    <span className="font-display font-extrabold text-ink">{formatDay(l.date, { day: "numeric" })}</span>
                  </span>
                  <span className="flex-1 text-sm">
                    <strong className="block text-ink">{l.kind === "full" ? "Full day off" : `Off ${formatTime(l.from || "09:00")} – ${formatTime(l.to || "11:00")}`}</strong>
                    <span className="text-slate-500">{l.note || "No note"}</span>
                  </span>
                  <button onClick={() => setLeaves(leaveList.filter((x) => x !== l))} className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-rose-600" aria-label="Remove leave">
                    <Icon name="x" className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>

            <form onSubmit={addLeave} className="mt-5 space-y-3 rounded-2xl border border-slate-200 p-4">
              <p className="text-sm font-bold text-ink">Add leave</p>
              <input name="date" type="date" required min={today} className="block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-blue" aria-label="Date" />
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
                {(["full", "partial"] as const).map((k) => (
                  <button key={k} type="button" onClick={() => setKind(k)} aria-pressed={kind === k} className={`rounded-lg py-2 ${kind === k ? "bg-white text-brand-blue shadow-soft" : "text-slate-600"}`}>
                    {k === "full" ? "Full day" : "Part of day"}
                  </button>
                ))}
              </div>
              {kind === "partial" && (
                <div className="grid grid-cols-2 gap-2">
                  <input name="from" type="time" defaultValue="09:00" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" aria-label="From" />
                  <input name="to" type="time" defaultValue="11:00" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" aria-label="Until" />
                </div>
              )}
              <input name="note" placeholder="Private note (optional)" className="block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-blue" aria-label="Note" />
              <button className="w-full rounded-xl bg-brand-navy py-2.5 text-sm font-semibold text-white hover:bg-brand-blue">Add leave</button>
            </form>
          </Panel>

          <Panel title="Preview: next 7 days">
            <ul className="space-y-1.5 text-sm">
              {Array.from({ length: 7 }, (_, i) => addDays(today, i)).map((ymd) => {
                const wd = new Date(`${ymd}T12:00:00Z`).getUTCDay();
                const list = week[wd === 0 ? 6 : wd - 1];
                const leave = leaveList.find((l) => l.date === ymd);
                return (
                  <li key={ymd} className="flex justify-between gap-3">
                    <span className="font-semibold text-ink">{formatDay(ymd)}</span>
                    <span className="text-right text-slate-500">{leave?.kind === "full" ? <span className="font-semibold text-rose-600">On leave</span> : list.length ? `${list.length} interval${list.length > 1 ? "s" : ""}` : "Closed"}</span>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
