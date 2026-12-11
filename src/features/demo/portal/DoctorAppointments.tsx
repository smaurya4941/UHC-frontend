"use client";

import { useState } from "react";
import { Avatar } from "@/components/premium/Avatar";
import { ModeBadge, Pill, StatusBadge } from "@/components/premium/Badge";
import { Icon } from "@/components/ui/Icon";
import { DOCTOR_REQUESTS, TODAY_QUEUE, type Mode } from "@/lib/demo/data";
import { addDays, formatDay, formatTime, istParts } from "@/lib/demo/time";
import { useNow } from "@/lib/demo/useNow";
import { PortalHeading } from "./PortalShell";

type Row = {
  reference: string;
  patient: string;
  initials: string;
  mode: Mode;
  dayOffset: number;
  time: string;
  status: "pending_confirmation" | "confirmed" | "in_progress" | "completed";
  payment: "unpaid" | "paid";
  note?: string;
};

const UPCOMING_EXTRA: Row[] = [
  { reference: "UHC-24-1080", patient: "Neha Bansal", initials: "NB", mode: "in_clinic", dayOffset: 1, time: "09:20", status: "confirmed", payment: "unpaid" },
  { reference: "UHC-24-1081", patient: "Riya Sharma", initials: "RS", mode: "online", dayOffset: 1, time: "10:20", status: "confirmed", payment: "unpaid" },
  { reference: "UHC-24-1082", patient: "Vivek Chauhan", initials: "VC", mode: "online", dayOffset: 2, time: "17:40", status: "confirmed", payment: "unpaid" },
  { reference: "UHC-24-1083", patient: "Ayesha Siddiqui", initials: "AS", mode: "in_clinic", dayOffset: 3, time: "11:00", status: "confirmed", payment: "unpaid" },
];

const TABS = [
  { key: "requests", label: "Requests" },
  { key: "upcoming", label: "Upcoming" },
  { key: "completed", label: "Completed" },
] as const;

export function DoctorAppointments() {
  const now = useNow();
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("requests");
  const [mode, setMode] = useState<"" | Mode>("");
  const [handled, setHandled] = useState<Record<string, "confirmed" | "declined">>({});
  if (now === null) return <div className="h-[60vh] animate-pulse rounded-3xl bg-slate-100" />;
  const today = istParts(now).ymd;

  const all: Row[] = [
    ...DOCTOR_REQUESTS.map((r) => ({ ...r, status: "pending_confirmation" as const, payment: "unpaid" as const, note: `Expires in ${r.expiresIn}` })),
    ...TODAY_QUEUE.map((q) => ({ ...q, dayOffset: 0, payment: (q.status === "completed" ? "paid" : "unpaid") as Row["payment"], status: q.status as Row["status"] })),
    ...UPCOMING_EXTRA,
  ];
  const rows = all
    .filter((r) => (tab === "requests" ? r.status === "pending_confirmation" : tab === "completed" ? r.status === "completed" : r.status === "confirmed" || r.status === "in_progress"))
    .filter((r) => !mode || r.mode === mode)
    .sort((a, b) => a.dayOffset - b.dayOffset || a.time.localeCompare(b.time));

  return (
    <>
      <PortalHeading title="Appointments" subtitle="Requests to confirm, upcoming consultations and history. Times in IST." />
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div role="tablist" className="inline-flex rounded-2xl bg-white p-1 shadow-soft ring-1 ring-slate-200/70">
          {TABS.map((t) => (
            <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)} className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${tab === t.key ? "bg-brand-navy text-white" : "text-slate-600 hover:text-ink"}`}>
              {t.label}
              {t.key === "requests" && <span className="ml-2 rounded-full bg-accent-coral px-1.5 text-xs text-white">{DOCTOR_REQUESTS.length - Object.keys(handled).length}</span>}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <Icon name="filter" className="h-4 w-4" />
          <span className="sr-only">Mode</span>
          <select value={mode} onChange={(e) => setMode(e.target.value as "" | Mode)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold text-ink outline-none">
            <option value="">All modes</option>
            <option value="online">Online</option>
            <option value="in_clinic">In-clinic</option>
          </select>
        </label>
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-slate-200/70">
        {rows.length === 0 ? (
          <p className="p-12 text-center text-slate-500">No appointments here.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {rows.map((r) => {
              const h = handled[r.reference];
              const ymd = addDays(today, r.dayOffset);
              return (
                <li key={r.reference} className="flex flex-col gap-4 p-5 md:flex-row md:items-center">
                  <span className="flex w-16 shrink-0 flex-col items-center rounded-2xl bg-slate-50 py-2 ring-1 ring-slate-200">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">{r.dayOffset === 0 ? "Today" : formatDay(ymd, { weekday: "short" })}</span>
                    <span className="font-display text-xl font-extrabold text-ink">{formatDay(ymd, { day: "numeric" })}</span>
                  </span>
                  <span className="flex flex-1 items-center gap-3">
                    <Avatar initials={r.initials} tone={r.mode === "online" ? "violet" : "teal"} size="md" />
                    <span>
                      <strong className="block text-ink">{r.patient}</strong>
                      <span className="text-sm text-slate-500">
                        {formatTime(r.time)} · <span className="font-mono text-xs">{r.reference}</span>
                      </span>
                    </span>
                  </span>
                  <span className="flex flex-wrap items-center gap-2">
                    <ModeBadge mode={r.mode} />
                    {r.status === "pending_confirmation" ? (
                      h ? (
                        <Pill tone={h === "confirmed" ? "green" : "slate"}>{h === "confirmed" ? "Confirmed" : "Declined"}</Pill>
                      ) : (
                        <>
                          <span className="text-xs font-semibold text-amber-700">{r.note}</span>
                          <button onClick={() => setHandled((m) => ({ ...m, [r.reference]: "declined" }))} className="rounded-xl px-3 py-1.5 text-sm font-semibold text-slate-600 hover:bg-slate-100">
                            Decline
                          </button>
                          <button onClick={() => setHandled((m) => ({ ...m, [r.reference]: "confirmed" }))} className="rounded-xl bg-emerald-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700">
                            Confirm
                          </button>
                        </>
                      )
                    ) : (
                      <>
                        <StatusBadge status={r.status} />
                        <Pill tone={r.payment === "paid" ? "green" : "amber"} icon="rupee">
                          {r.payment === "paid" ? "Paid" : "Unpaid"}
                        </Pill>
                      </>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
