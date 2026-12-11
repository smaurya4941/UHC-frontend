"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/premium/Avatar";
import { ModeBadge, PaymentBadge, StatusBadge } from "@/components/premium/Badge";
import { Icon } from "@/components/ui/Icon";
import { PATIENT_APPOINTMENTS } from "@/lib/demo/data";
import { useNow } from "@/lib/demo/useNow";
import { PortalHeading } from "./PortalShell";
import { resolveAppointment } from "./helpers";

const TABS = [
  { key: "upcoming", label: "Upcoming", test: (s: string) => s === "confirmed" || s === "pending_confirmation", empty: "No upcoming appointments." },
  { key: "past", label: "Past", test: (s: string) => s === "completed", empty: "Completed consultations will appear here." },
  { key: "other", label: "Cancelled & other", test: (s: string) => s === "cancelled" || s === "expired", empty: "Nothing here." },
] as const;

export function PatientAppointments() {
  const now = useNow();
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("upcoming");
  if (now === null) return <div className="h-[60vh] animate-pulse rounded-3xl bg-slate-100" />;

  const current = TABS.find((t) => t.key === tab)!;
  const rows = PATIENT_APPOINTMENTS.map((a) => resolveAppointment(a, now))
    .filter((a) => current.test(a.status))
    .sort((a, b) => (tab === "upcoming" ? a.start - b.start : b.start - a.start));

  return (
    <>
      <PortalHeading
        title="My appointments"
        subtitle="All times are in India Standard Time (IST)."
        action={
          <Link href="/doctors" className="inline-flex items-center gap-2 self-start rounded-xl bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-glow">
            <Icon name="plus" className="h-4 w-4" /> Book appointment
          </Link>
        }
      />

      <div role="tablist" aria-label="Appointment groups" className="inline-flex rounded-2xl bg-white p-1 shadow-soft ring-1 ring-slate-200/70">
        {TABS.map((t) => {
          const n = PATIENT_APPOINTMENTS.filter((a) => t.test(a.status)).length;
          const on = t.key === tab;
          return (
            <button
              key={t.key}
              role="tab"
              aria-selected={on}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${on ? "bg-brand-navy text-white" : "text-slate-600 hover:text-ink"}`}
            >
              {t.label}
              <span className={`rounded-full px-1.5 text-xs ${on ? "bg-white/20" : "bg-slate-100"}`}>{n}</span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel" className="mt-6">
        {rows.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-slate-200 bg-white p-12 text-center">
            <Icon name="calendar" className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 font-semibold text-ink">{current.empty}</p>
            <Link href="/doctors" className="mt-3 inline-block text-sm font-semibold text-brand-blue hover:underline">
              Find a doctor
            </Link>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-slate-200/70 md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs tracking-wider text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Date & time</th>
                    <th className="px-5 py-3 font-semibold">Doctor</th>
                    <th className="px-5 py-3 font-semibold">Mode</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Payment</th>
                    <th className="px-5 py-3 font-semibold">Reference</th>
                    <th className="px-5 py-3">
                      <span className="sr-only">Open</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((a) => (
                    <tr key={a.reference} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <strong className="block text-ink">{a.day}</strong>
                        <span className="text-slate-500">{a.timeLabel}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="flex items-center gap-3">
                          <Avatar initials={a.doctorObj.initials} tone={a.doctorObj.tone} size="sm" />
                          <span>
                            <strong className="block text-ink">{a.doctorObj.name}</strong>
                            <span className="text-slate-500">{a.spec.name}</span>
                          </span>
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <ModeBadge mode={a.mode} />
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={a.status} />
                      </td>
                      <td className="px-5 py-4">
                        <PaymentBadge payment={a.payment} />
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-slate-500">{a.reference}</td>
                      <td className="px-5 py-4 text-right">
                        <Link href={`/demo/patient/appointments/${a.reference}`} className="rounded-lg px-3 py-1.5 font-semibold text-brand-blue hover:bg-blue-50">
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <ul className="space-y-3 md:hidden">
              {rows.map((a) => (
                <li key={a.reference}>
                  <Link href={`/demo/patient/appointments/${a.reference}`} className="block rounded-3xl bg-white p-5 shadow-soft ring-1 ring-slate-200/70">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-slate-500">{a.reference}</span>
                      <StatusBadge status={a.status} />
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <Avatar initials={a.doctorObj.initials} tone={a.doctorObj.tone} size="md" />
                      <span>
                        <strong className="block text-ink">{a.doctorObj.name}</strong>
                        <span className="text-sm text-slate-500">
                          {a.day} · {a.timeLabel}
                        </span>
                      </span>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <ModeBadge mode={a.mode} />
                      <PaymentBadge payment={a.payment} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </>
  );
}
