"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { advancedExtras, beginnerFeatures } from "./clinicFeatureData";

const clinicTypes = [
  { id: "beginner", label: "Beginner" },
  { id: "advanced", label: "Advanced" },
] as const;

export function ClinicFeatures() {
  const [selected, setSelected] = useState(0);
  const clinicType = clinicTypes[selected];
  const isAdvanced = clinicType.id === "advanced";

  return (
    <section id="facilities" aria-labelledby="facilities-title" className="scroll-mt-24 border-t border-slate-200 bg-surface py-12 md:py-16">
      <div className="mx-auto w-full max-w-7xl px-5 md:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 id="facilities-title" className="text-[1.75rem] leading-tight font-bold text-brand-navy md:text-[2.125rem]">Compare clinic types</h2>
          <fieldset className="relative grid w-full max-w-xs grid-cols-2 rounded-full border border-slate-300 bg-white p-1">
            <legend className="sr-only">Clinic type</legend>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-brand-blue motion-safe:transition-transform motion-safe:duration-200 ${selected === 1 ? "translate-x-full" : ""}`}
            />
            {clinicTypes.map(({ id, label }, index) => (
              <label key={id} className="relative min-w-0 cursor-pointer">
                <input
                  type="radio"
                  name="clinic-type"
                  value={id}
                  checked={index === selected}
                  onChange={() => setSelected(index)}
                  aria-controls="clinic-feature-list"
                  className="peer sr-only"
                />
                <span className="flex min-h-11 items-center justify-center rounded-full px-3 text-sm font-semibold text-brand-navy peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-teal-dark">
                  {label}
                </span>
              </label>
            ))}
          </fieldset>
        </div>
        <div id="clinic-feature-list" className="rounded-2xl border border-slate-200 bg-white p-5 md:p-7">
          <h3 className="text-xl font-bold text-brand-navy">{clinicType.label} clinic features</h3>
          {isAdvanced && (
            <div className="mt-5 rounded-xl border border-brand-teal-dark/25 bg-teal-50 p-4">
              <h4 className="font-bold text-brand-teal-dark">Exclusive to Advanced</h4>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {advancedExtras.map(({ icon, label }) => (
                  <li key={label} className="flex items-center gap-3 text-sm font-semibold text-brand-navy">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-brand-teal-dark text-white">
                      <Icon name={icon} className="h-5 w-5" />
                    </span>
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {isAdvanced && <h4 className="mt-5 font-bold text-brand-navy">All Beginner features included</h4>}
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {beginnerFeatures.map(({ icon, label }) => (
              <li key={label} className="flex items-center gap-3 rounded-lg bg-surface p-3 text-sm font-semibold text-brand-navy">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-white text-brand-teal-dark">
                  <Icon name={icon} className="h-5 w-5" />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
