"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/premium/Avatar";
import { Pill } from "@/components/premium/Badge";
import { Icon } from "@/components/ui/Icon";
import { DOCTOR_ME, doctorBySlug, fee, modeLabel, specializationOf } from "@/lib/demo/data";
import { Panel, PortalHeading } from "./PortalShell";

const DURATIONS = [10, 15, 20, 30, 45, 60];
const CHECKLIST = [
  "Password and two-step verification set",
  "Photo, biography and languages",
  "Specialization added by UHC",
  "Credentials verified",
  "Consultation modes and fees",
  "Weekly availability",
  "In-clinic location assigned",
  "Published by UHC admin",
];
const field = "mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-ink outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20";

export function DoctorProfile() {
  const me = doctorBySlug(DOCTOR_ME)!;
  const spec = specializationOf(me.specialization);
  const [services, setServices] = useState(me.services.map((s) => ({ ...s, enabled: true })));
  const [saved, setSaved] = useState(false);

  return (
    <>
      <PortalHeading
        title="Professional profile"
        subtitle="What patients see on your public profile."
        action={
          <Link href={`/doctors/${me.slug}`} className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-soft hover:border-brand-blue/40">
            <Icon name="external" className="h-4 w-4" /> View public profile
          </Link>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <section className="relative overflow-hidden rounded-[2rem] bg-white shadow-soft ring-1 ring-slate-200/70">
            <div className="h-28 bg-vibrant-gradient" />
            <div className="px-6 pb-6">
              <div className="-mt-12 flex items-end justify-between gap-4">
                <Avatar initials={me.initials} tone={me.tone} size="xl" className="ring-4 ring-white" />
                <button className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-ink hover:bg-slate-200">
                  <Icon name="edit" className="h-4 w-4" /> Change photo
                </button>
              </div>
              <div className="mt-4">
                <h2 className="text-2xl font-extrabold text-ink">{me.name}</h2>
                <p className="text-slate-500">
                  {spec.name} · {me.qualifications}
                </p>
              </div>
              <p className="mt-3 text-xs text-slate-500">New photos are reviewed by UHC before they appear publicly.</p>
            </div>
          </section>

          <Panel title="About you">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSaved(true);
              }}
              className="grid gap-4 sm:grid-cols-2"
            >
              <label className="text-sm font-semibold text-ink">
                Experience (years)
                <input type="number" min={0} max={70} defaultValue={me.experience_years} className={field} />
              </label>
              <label className="text-sm font-semibold text-ink">
                Languages
                <input defaultValue={me.languages.join(", ")} className={field} />
              </label>
              <label className="text-sm font-semibold text-ink sm:col-span-2">
                Biography
                <textarea rows={4} defaultValue={me.biography} maxLength={4000} className={field} />
              </label>
              <label className="text-sm font-semibold text-ink sm:col-span-2">
                Areas of focus
                <input defaultValue={me.focus.join(", ")} className={field} />
              </label>
              <div className="flex items-center gap-3 sm:col-span-2">
                <button className="rounded-xl bg-brand-gradient px-6 py-2.5 text-sm font-semibold text-white shadow-glow">Save changes</button>
                {saved && (
                  <span role="status" className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700">
                    <Icon name="check" className="h-4 w-4" /> Saved
                  </span>
                )}
              </div>
              <p className="flex items-start gap-2 rounded-2xl bg-amber-50 p-3 text-xs text-amber-900 sm:col-span-2">
                <Icon name="info" className="h-4 w-4 shrink-0" /> Changing your name, qualifications or registration sends your profile back for review and hides it until UHC approves.
              </p>
            </form>
          </Panel>

          <Panel title="Consultation services">
            <div className="grid gap-4 md:grid-cols-2">
              {services.map((s, i) => (
                <div key={s.mode} className={`rounded-2xl p-5 ring-1 transition ${s.enabled ? "bg-white ring-slate-200" : "bg-slate-50 ring-slate-200 opacity-70"}`}>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 font-bold text-ink">
                      <span className={`flex h-9 w-9 items-center justify-center rounded-xl text-white ${s.mode === "online" ? "bg-accent-violet" : "bg-brand-teal-dark"}`}>
                        <Icon name={s.mode === "online" ? "video" : "building"} className="h-4 w-4" />
                      </span>
                      {modeLabel(s.mode)}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={s.enabled}
                      aria-label={`${modeLabel(s.mode)} enabled`}
                      onClick={() => setServices((l) => l.map((x, j) => (j === i ? { ...x, enabled: !x.enabled } : x)))}
                      className={`relative h-6 w-11 rounded-full transition ${s.enabled ? "bg-emerald-500" : "bg-slate-300"}`}
                    >
                      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${s.enabled ? "left-[1.375rem]" : "left-0.5"}`} />
                    </button>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <label className="text-xs font-semibold text-slate-500">
                      Fee (₹)
                      <input
                        type="number"
                        min={0}
                        step={50}
                        value={s.fee_minor / 100}
                        onChange={(e) => setServices((l) => l.map((x, j) => (j === i ? { ...x, fee_minor: Math.max(0, Number(e.target.value)) * 100 } : x)))}
                        className={field}
                      />
                    </label>
                    <label className="text-xs font-semibold text-slate-500">
                      Slot length
                      <select value={s.duration_minutes} onChange={(e) => setServices((l) => l.map((x, j) => (j === i ? { ...x, duration_minutes: Number(e.target.value) } : x)))} className={field}>
                        {DURATIONS.map((d) => (
                          <option key={d} value={d}>
                            {d} min
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <p className="mt-3 text-xs text-slate-500">
                    Patients see {fee(s.fee_minor)} · {s.duration_minutes} min{s.mode === "in_clinic" ? ` · ${me.room}` : ""}
                  </p>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Profile status">
            <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 ring-1 ring-emerald-200">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500 text-white">
                <Icon name="shield" />
              </span>
              <div>
                <p className="font-bold text-emerald-900">Live in the directory</p>
                <p className="text-sm text-emerald-800">Verified and published</p>
              </div>
            </div>
            <ol className="mt-5 space-y-3">
              {CHECKLIST.map((c) => (
                <li key={c} className="flex items-center gap-3 text-sm">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                    <Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                  <span className="text-slate-700">{c}</span>
                </li>
              ))}
            </ol>
          </Panel>

          <Panel title="Credentials">
            <ul className="space-y-2">
              {[
                ["Medical registration", "Verified"],
                ["Qualification certificate", "Verified"],
              ].map(([k, v]) => (
                <li key={k} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-blue shadow-soft">
                    <Icon name="file" className="h-5 w-5" />
                  </span>
                  <span className="flex-1 text-sm">
                    <strong className="block text-ink">{k}</strong>
                    <span className="text-xs text-slate-500">PDF · private, only UHC reviewers can open</span>
                  </span>
                  <Pill tone="green">{v}</Pill>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
