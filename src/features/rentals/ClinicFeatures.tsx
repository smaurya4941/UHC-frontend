"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { clinicFeatures } from "./clinicFeatureData";

const clinicTypes = [
  { id: "beginner", label: "Beginner" },
  { id: "advanced", label: "Advanced" },
] as const;

export function ClinicFeatures() {
  const [selected, setSelected] = useState<(typeof clinicTypes)[number]["id"]>("beginner");
  const isAdvanced = selected === "advanced";

  return (
    <section id="facilities" aria-labelledby="facilities-title" className="scroll-mt-24 bg-linear-to-b from-surface to-white py-12 md:py-16">
      <div className="mx-auto w-full max-w-7xl px-5 md:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 id="facilities-title" className="text-[1.75rem] leading-tight font-bold text-brand-navy md:text-[2.125rem]">Compare clinic types</h2>
          <fieldset className="relative grid w-full min-w-0 max-w-xs grid-cols-2 rounded-full bg-white p-1 shadow-soft">
            <legend className="sr-only">Clinic type</legend>
            <span aria-hidden="true" className={`pointer-events-none absolute inset-y-1 left-1 w-[calc(50%_-_0.25rem)] rounded-full bg-brand-blue motion-safe:transition-transform motion-safe:duration-200 ${isAdvanced ? "translate-x-full" : ""}`} />
            {clinicTypes.map(({ id, label }) => (
              <label key={id} className="relative min-w-0 cursor-pointer">
                <input
                  type="radio"
                  name="clinic-type"
                  value={id}
                  checked={id === selected}
                  onChange={() => setSelected(id)}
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
        <div id="clinic-feature-list" className="rounded-2xl bg-white p-5 shadow-soft md:p-7">
          <h3 className="text-2xl leading-tight font-bold text-brand-navy">{isAdvanced ? "Advanced clinic" : "Beginner clinic"}</h3>
          <p className="mt-1 text-base text-slate-600">Furnished clinic with shared practice support.</p>
          <ul role="list" className="mt-5 grid gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {clinicFeatures.filter(({ advancedOnly }) => isAdvanced || !advancedOnly).map(({ icon, label, advancedOnly }) => (
              <li key={label} className={`flex min-w-0 items-center gap-3 text-base leading-snug lg:text-lg ${advancedOnly ? "font-bold text-brand-navy" : "text-slate-700"}`}>
                <span className={`grid size-11 shrink-0 place-items-center rounded-xl text-brand-teal-dark ${advancedOnly ? "bg-teal-100" : "bg-surface"}`}>
                  <Icon name={icon} className="size-6" />
                </span>
                <span>{label}{advancedOnly && <span className="sr-only"> (Advanced feature)</span>}</span>
                {advancedOnly && <Icon name="star" className="size-4 shrink-0 text-brand-teal-dark" />}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
