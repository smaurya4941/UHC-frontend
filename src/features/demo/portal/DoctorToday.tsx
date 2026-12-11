"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/premium/Avatar";
import { ModeBadge, Pill, StatusBadge } from "@/components/premium/Badge";
import { Icon, type IconName } from "@/components/ui/Icon";
import { DOCTOR_ME, DOCTOR_REQUESTS, TODAY_QUEUE, WEEK_LOAD, doctorBySlug, fee, type QueueItem } from "@/lib/demo/data";
import { addDays, formatDay, formatTime, fromMinutes, istParts } from "@/lib/demo/time";
import { useNow } from "@/lib/demo/useNow";
import { Panel } from "./PortalShell";
import { greeting } from "./helpers";

export function DoctorToday() {
  const now = useNow();
  const me = doctorBySlug(DOCTOR_ME)!;
  const [queue, setQueue] = useState<QueueItem[]>(TODAY_QUEUE);
  const [requests, setRequests] = useState(DOCTOR_REQUESTS.map((r) => ({ ...r, state: "pending" as "pending" | "confirmed" | "declined" })));
  if (now === null) return <div className="h-[70vh] animate-pulse rounded-3xl bg-slate-100" />;

  const today = istParts(now).ymd;
  const current = queue.find((q) => q.status === "in_progress");
  const done = queue.filter((q) => q.status === "completed").length;
  const missingLinks = queue.filter((q) => q.mode === "online" && q.status === "confirmed" && !q.link);
  const pendingCount = requests.filter((r) => r.state === "pending").length;

  const setStatus = (ref: string, status: QueueItem["status"]) =>
    setQueue((list) => list.map((q) => (q.reference === ref ? { ...q, status } : status === "in_progress" && q.status === "in_progress" ? { ...q, status: "completed" } : q)));

  const stats: { icon: IconName; label: string; value: string; tone: string }[] = [
    { icon: "calendar", label: "Today's appointments", value: String(queue.length), tone: "from-sky-400 to-blue-600" },
    { icon: "check", label: "Completed", value: `${done}/${queue.length}`, tone: "from-emerald-300 to-teal-600" },
    { icon: "clock", label: "Requests waiting", value: String(pendingCount), tone: "from-amber-300 to-orange-500" },
    { icon: "video", label: "Online today", value: String(queue.filter((q) => q.mode === "online").length), tone: "from-violet-400 to-indigo-600" },
  ];
  const maxLoad = Math.max(...WEEK_LOAD, 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-500">{formatDay(today, { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1 className="text-3xl font-extrabold text-ink">
            {greeting(now)}, Dr. {me.name.split(" ").at(-1)}
          </h1>
        </div>
        <Pill tone="green" icon="shield" className="self-start md:self-auto">
          Verified · Published
        </Pill>
      </div>

      {missingLinks.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200 sm:flex-row sm:items-center">
          <Icon name="alert" className="h-5 w-5 shrink-0 text-amber-600" />
          <p className="flex-1 text-sm text-amber-900">
            <strong>{missingLinks.length} online appointment</strong> has no meeting link yet ({missingLinks.map((m) => `${formatTime(m.time)} · ${m.patient}`).join(", ")}).
          </p>
          <button
            onClick={() => setQueue((l) => l.map((q) => (missingLinks.some((m) => m.reference === q.reference) ? { ...q, link: true } : q)))}
            className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600"
          >
            Add link
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="relative overflow-hidden rounded-3xl bg-white p-5 shadow-soft ring-1 ring-slate-200/70">
            <span className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br text-white ${s.tone}`}>
              <Icon name={s.icon} />
            </span>
            <p className="mt-4 font-display text-3xl font-extrabold text-ink">{s.value}</p>
            <p className="text-sm text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      {current && (
        <section className="relative overflow-hidden rounded-[2rem] bg-vibrant-gradient p-6 text-white shadow-lift">
          <div className="absolute inset-0 bg-dots opacity-20" />
          <div className="relative flex flex-col gap-4 md:flex-row md:items-center">
            <span className="inline-flex items-center gap-2 self-start rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
              <span className="h-2 w-2 animate-pulse rounded-full bg-white" /> In consultation now
            </span>
            <div className="flex flex-1 items-center gap-3">
              <Avatar initials={current.initials} tone="amber" size="md" className="ring-2 ring-white/50" />
              <div>
                <p className="font-display text-lg font-bold">
                  {current.patient}, {current.age}
                </p>
                <p className="text-sm text-blue-100">
                  {formatTime(current.time)} · {current.reason}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur hover:bg-white/25">Open workspace</button>
              <button onClick={() => setStatus(current.reference, "completed")} className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-brand-navy">
                Complete
              </button>
            </div>
          </div>
        </section>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Panel title="Today's queue" action={<span className="text-xs text-slate-500">Updated {formatTime(fromMinutes(istParts(now).minutes))}</span>}>
          <ol className="space-y-2">
            {queue.map((q) => {
              const doneRow = q.status === "completed";
              return (
                <li key={q.reference} className={`flex flex-col gap-3 rounded-2xl p-3 transition sm:flex-row sm:items-center ${q.status === "in_progress" ? "bg-violet-50 ring-1 ring-violet-200" : "hover:bg-slate-50"} ${doneRow ? "opacity-60" : ""}`}>
                  <span className="w-20 shrink-0 font-display text-sm font-bold text-ink">{formatTime(q.time)}</span>
                  <span className="flex flex-1 items-center gap-3">
                    <Avatar initials={q.initials} tone={q.mode === "online" ? "violet" : "teal"} size="sm" />
                    <span className="min-w-0">
                      <strong className="block truncate text-ink">
                        {q.patient} <span className="font-normal text-slate-400">· {q.age}</span>
                      </strong>
                      <span className="block truncate text-xs text-slate-500">{q.reason}</span>
                    </span>
                  </span>
                  <span className="flex flex-wrap items-center gap-2">
                    <ModeBadge mode={q.mode} />
                    {q.mode === "in_clinic" && !doneRow && (
                      <Pill tone={q.attendance === "checked_in" ? "green" : "slate"}>{q.attendance === "checked_in" ? "Checked in" : "Not checked in"}</Pill>
                    )}
                    {q.mode === "online" && !doneRow && <Pill tone={q.link ? "green" : "amber"}>{q.link ? "Link set" : "Link missing"}</Pill>}
                    {doneRow ? (
                      <StatusBadge status="completed" />
                    ) : q.status === "in_progress" ? (
                      <StatusBadge status="in_progress" />
                    ) : (
                      <button
                        onClick={() => setStatus(q.reference, "in_progress")}
                        disabled={q.mode === "in_clinic" && q.attendance !== "checked_in"}
                        title={q.mode === "in_clinic" && q.attendance !== "checked_in" ? "Waiting for check-in at reception" : undefined}
                        className="rounded-xl bg-brand-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-blue disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                      >
                        Start
                      </button>
                    )}
                  </span>
                </li>
              );
            })}
          </ol>
        </Panel>

        <div className="space-y-6">
          <Panel
            title="New requests"
            action={
              <Link href="/demo/doctor/appointments" className="text-sm font-semibold text-brand-blue hover:underline">
                View all
              </Link>
            }
          >
            <ul className="space-y-3">
              {requests.map((r) => (
                <li key={r.reference} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-center gap-3">
                    <Avatar initials={r.initials} tone="pink" size="sm" />
                    <div className="flex-1 text-sm">
                      <strong className="block text-ink">{r.patient}</strong>
                      <span className="text-slate-500">
                        {formatDay(addDays(today, r.dayOffset))} · {formatTime(r.time)}
                      </span>
                    </div>
                    <ModeBadge mode={r.mode} />
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    {r.reason} · {fee(me.services.find((s) => s.mode === r.mode)!.fee_minor)}
                  </p>
                  {r.state === "pending" ? (
                    <div className="mt-3 flex items-center gap-2">
                      <span className="flex-1 text-xs font-semibold text-amber-700">Expires in {r.expiresIn}</span>
                      <button onClick={() => setRequests((l) => l.map((x) => (x.reference === r.reference ? { ...x, state: "declined" } : x)))} className="rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100">
                        Decline
                      </button>
                      <button onClick={() => setRequests((l) => l.map((x) => (x.reference === r.reference ? { ...x, state: "confirmed" } : x)))} className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">
                        Confirm
                      </button>
                    </div>
                  ) : (
                    <p className={`mt-3 text-xs font-bold ${r.state === "confirmed" ? "text-emerald-700" : "text-slate-500"}`}>{r.state === "confirmed" ? "✓ Confirmed · patient notified" : "Declined"}</p>
                  )}
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="This week">
            <div className="flex items-end gap-2">
              {WEEK_LOAD.map((n, i) => {
                const ymd = addDays(today, i);
                return (
                  <div key={ymd} className="flex flex-1 flex-col items-center gap-2">
                    <span className="text-xs font-bold text-ink">{n || ""}</span>
                    <div className="flex h-28 w-full items-end">
                      <div
                        className={`w-full rounded-t-xl ${i === 0 ? "bg-brand-gradient" : n ? "bg-gradient-to-t from-sky-300 to-violet-300" : "bg-slate-100"}`}
                        style={{ height: `${Math.max(6, Math.round((n / maxLoad) * 112))}px` }}
                        title={`${n} confirmed`}
                      />
                    </div>
                    <span className={`text-[11px] font-semibold ${i === 0 ? "text-brand-blue" : "text-slate-500"}`}>{i === 0 ? "Today" : formatDay(ymd, { weekday: "short" })}</span>
                  </div>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-slate-500">Confirmed appointments per day</p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
