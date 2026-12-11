"use client";

import Link from "next/link";
import { Avatar } from "@/components/premium/Avatar";
import { Icon } from "@/components/ui/Icon";
import { PATIENT_APPOINTMENTS } from "@/lib/demo/data";
import { useNow } from "@/lib/demo/useNow";
import { PortalHeading } from "./PortalShell";
import { resolveAppointment } from "./helpers";

export function PatientPrescriptions() {
  const now = useNow();
  if (now === null) return <div className="h-[50vh] animate-pulse rounded-3xl bg-slate-100" />;
  const items = PATIENT_APPOINTMENTS.filter((a) => a.prescription)
    .map((a) => resolveAppointment(a, now))
    .sort((a, b) => b.start - a.start);

  return (
    <>
      <PortalHeading title="Prescriptions" subtitle="Prescriptions issued by your doctors after a consultation. Only you and your doctor can see them." />
      <div className="grid gap-5 md:grid-cols-2">
        {items.map((a) => (
          <article key={a.reference} className="group relative overflow-hidden rounded-3xl bg-white p-6 shadow-soft ring-1 ring-slate-200/70 transition hover:shadow-lift">
            <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-gradient-to-br from-teal-100 to-sky-100" />
            <div className="relative flex items-start gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-300 to-teal-600 text-white shadow-soft">
                <Icon name="pill" className="h-7 w-7" />
              </span>
              <div className="flex-1">
                <p className="text-xs font-semibold text-slate-500">{a.longDay}</p>
                <h2 className="text-lg font-bold text-ink">Consultation prescription</h2>
                <p className="mt-1 font-mono text-xs text-slate-400">{a.reference} · Version 1 · PDF</p>
              </div>
            </div>
            <div className="relative mt-5 flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
              <Avatar initials={a.doctorObj.initials} tone={a.doctorObj.tone} size="sm" />
              <span className="flex-1 text-sm">
                <strong className="block text-ink">{a.doctorObj.name}</strong>
                <span className="text-slate-500">{a.spec.name}</span>
              </span>
            </div>
            <div className="relative mt-5 flex gap-2">
              <button className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-gradient px-4 py-2.5 text-sm font-semibold text-white shadow-glow">
                <Icon name="download" className="h-4 w-4" /> Download
              </button>
              <Link href={`/demo/patient/appointments/${a.reference}`} className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-ink hover:border-brand-blue/40">
                Appointment
              </Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
