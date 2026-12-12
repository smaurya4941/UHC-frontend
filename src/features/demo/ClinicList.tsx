"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { CLINICS, fee, type DemoClinic } from "@/lib/demo/data";
import { EnquiryForm } from "./EnquiryForm";

const container = "mx-auto w-full max-w-7xl px-5 md:px-8";
const action = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold";
const primary = `${action} bg-brand-blue text-white hover:bg-brand-blue-dark`;
const secondary = `${action} border border-slate-300 bg-white text-brand-blue hover:border-brand-blue hover:bg-surface`;
const filter = "min-h-11 w-full rounded-md border border-slate-400 bg-white px-2.5 text-sm text-brand-navy";
const floors = [...new Set(CLINICS.map((clinic) => clinic.floor))].sort((a, b) => a - b);
const quickSearches = ["General practice", "Dermatology", "Dental"];

const statuses = {
  available: { label: "Available", color: "bg-emerald-50 text-emerald-800" },
  reserved: { label: "Reserved", color: "bg-amber-50 text-amber-800" },
  occupied: { label: "Occupied", color: "bg-white text-slate-700" },
};

const sorts: Record<string, (a: DemoClinic, b: DemoClinic) => number> = {
  available: (a, b) => Number(b.status === "available") - Number(a.status === "available"),
  "rent-low": (a, b) => a.rent_minor - b.rent_minor,
  "rent-high": (a, b) => b.rent_minor - a.rent_minor,
  largest: (a, b) => b.area_sqft - a.area_sqft,
};

export function ClinicList({ children }: { children: ReactNode }) {
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [floor, setFloor] = useState("");
  const [sort, setSort] = useState("available");
  const [preferredClinic, setPreferredClinic] = useState("");

  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = CLINICS.filter((clinic) => {
    if ((status && clinic.status !== status) || (floor && String(clinic.floor) !== floor)) return false;
    const searchable = [clinic.name, `Floor ${clinic.floor}`, clinic.suits, ...clinic.facilities.map((facility) => facility.label)].join(" ").toLowerCase();
    return terms.every((term) => searchable.includes(term));
  }).sort(sorts[sort]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setQuery(input.trim());
  }

  function reset() {
    setInput("");
    setQuery("");
    setStatus("");
    setFloor("");
    setSort("available");
  }

  return (
    <>
      <section aria-labelledby="clinic-directory-title" className="relative overflow-hidden bg-brand-navy py-12 text-white sm:py-16 lg:py-20">
        {/* Stock photo (Pexels 31730305); replace with a photo of the real building. */}
        <Image src="/clinics/building.webp" alt="" fill priority sizes="100vw" className="object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-navy via-brand-navy/85 to-brand-navy/40" aria-hidden="true" />
        <div className={`${container} relative`}>
          <div className="max-w-2xl">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-brand-teal">
            <Icon name="mapPin" className="h-4 w-4 shrink-0" /> UHC Tower, Sector 18, Noida
          </p>
          <h1 id="clinic-directory-title" className="mt-3 text-[2.375rem] leading-[1.1] font-bold sm:text-5xl">
            Your own clinic, ready to start
          </h1>
          <p className="mt-4 max-w-lg text-lg text-blue-50">
            Furnished consultation rooms for monthly rent, with a shared reception, waiting lounges and parking for your patients.
          </p>

          <form role="search" aria-label="Search clinic rooms" onSubmit={search} className="mt-7 grid gap-1.5 overflow-hidden rounded-xl bg-white p-1.5 text-brand-navy shadow-lg focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-white sm:grid-cols-[1fr_auto]">
            <label className="flex min-w-0 items-center gap-2.5 px-3.5 sm:px-4">
              <Icon name="search" className="h-5 w-5 shrink-0 text-slate-500" />
              <span className="sr-only">Search by clinic, speciality or facility</span>
              <input
                type="search"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Clinic, speciality or facility"
                className="min-h-12 min-w-0 flex-1 text-sm focus-visible:outline-offset-[-3px]"
              />
            </label>
            <button className="min-h-12 rounded-lg bg-brand-blue px-6 font-semibold text-white hover:bg-brand-blue-dark focus-visible:outline-offset-[-4px]">
              Search clinics
            </button>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 text-sm">
            <span className="text-blue-100">Rooms set up for</span>
            {quickSearches.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => { setInput(item); setQuery(item); }}
                className="min-h-11 underline decoration-white/50 underline-offset-4 hover:decoration-white"
              >
                {item}
              </button>
            ))}
          </div>
          </div>
        </div>
      </section>

      <div className="border-b border-slate-200 bg-surface">
        <div className={`${container} flex flex-wrap items-end gap-3 py-3 sm:gap-4`} aria-label="Clinic filters" role="group">
          <label className="min-w-0 flex-[1_1_8rem] text-xs font-semibold text-slate-700 sm:flex-none">
            Availability
            <select value={status} onChange={(event) => setStatus(event.target.value)} className={`${filter} mt-1 block sm:w-40`}>
              <option value="">Any availability</option>
              <option value="available">Available now</option>
              <option value="reserved">Reserved</option>
              <option value="occupied">Occupied</option>
            </select>
          </label>
          <label className="min-w-0 flex-[1_1_7rem] text-xs font-semibold text-slate-700 sm:flex-none">
            Floor
            <select value={floor} onChange={(event) => setFloor(event.target.value)} className={`${filter} mt-1 block sm:w-32`}>
              <option value="">Any floor</option>
              {floors.map((number) => <option key={number} value={number}>Floor {number}</option>)}
            </select>
          </label>
          <label className="min-w-0 flex-[1_1_9rem] text-xs font-semibold text-slate-700 sm:ml-auto sm:flex-none">
            Sort by
            <select value={sort} onChange={(event) => setSort(event.target.value)} className={`${filter} mt-1 block sm:w-44`}>
              <option value="available">Available first</option>
              <option value="rent-low">Lowest rent</option>
              <option value="rent-high">Highest rent</option>
              <option value="largest">Largest room</option>
            </select>
          </label>
        </div>
      </div>

      <div className={`${container} grid items-start gap-6 py-7 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-8 lg:py-9`}>
        <section id="clinics" aria-labelledby="clinic-results" className="min-w-0 scroll-mt-24">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
            <div aria-live="polite" aria-atomic="true">
              <h2 id="clinic-results" className="text-2xl leading-tight font-bold text-brand-navy">
                {shown.length} {shown.length === 1 ? "clinic" : "clinics"} at UHC Tower
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {query ? <>Results for <strong className="break-all">&ldquo;{query}&rdquo;</strong></> : "Furnished rooms for monthly rent"}
              </p>
            </div>
            {(query || status || floor || sort !== "available") && (
              <button type="button" onClick={reset} className="min-h-11 text-sm font-semibold text-brand-blue hover:underline">Clear filters</button>
            )}
          </div>

          {shown.length === 0 ? (
            <div className="rounded-lg border border-slate-200 p-6">
              <p className="font-bold text-brand-navy">No rooms match your search</p>
              <p className="mt-1 text-sm text-slate-600">Try another clinic, speciality, floor, or availability.</p>
            </div>
          ) : (
            <ul className="space-y-4">
              {shown.map((clinic) => {
                const available = clinic.status === "available";
                const badge = statuses[clinic.status];

                return (
                  <li key={clinic.slug} className="grid overflow-hidden rounded-xl border border-slate-200 bg-white sm:grid-cols-[14rem_minmax(0,1fr)] md:grid-cols-[16rem_minmax(0,1fr)_auto]">
                    <div className="relative aspect-[4/3] sm:row-span-2 sm:aspect-auto sm:min-h-44 md:row-span-1">
                      <Image src={clinic.image} alt={`${clinic.name} consultation room`} fill sizes="(max-width: 639px) 100vw, 256px" className={`object-cover ${available ? "" : "grayscale-[40%]"}`} />
                      <span className={`absolute top-3 left-3 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ${badge.color}`}>{badge.label}</span>
                    </div>
                    <div className="min-w-0 p-4 sm:p-5">
                      <h3 className="text-xl leading-tight font-bold text-brand-navy">{clinic.name}</h3>
                      <p className="mt-1 text-sm text-slate-600">Floor {clinic.floor} · {clinic.area_sqft} sq ft</p>
                      <p className="mt-3 text-sm text-slate-800"><span className="text-slate-500">Suits:</span> <span className="font-medium">{clinic.suits}</span></p>
                      <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600">
                        {clinic.facilities.map((facility) => (
                          <li key={facility.label} className="flex items-center gap-1">
                            <Icon name="check" className="h-3.5 w-3.5 shrink-0 text-brand-blue" />
                            {facility.label}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-4 py-3 sm:col-start-2 sm:px-5 md:col-start-auto md:flex-col md:items-end md:justify-center md:border-t-0 md:border-l md:py-5">
                      <p className="text-sm whitespace-nowrap text-slate-600">
                        <strong className="text-lg text-brand-navy">{fee(clinic.rent_minor)}</strong> / month
                      </p>
                      <a
                        href="#enquiry"
                        aria-label={`${available ? "Enquire about" : "Join waitlist for"} ${clinic.name}`}
                        onClick={() => setPreferredClinic(clinic.slug)}
                        className={available ? primary : secondary}
                      >
                        {available ? "Enquire" : "Join waitlist"}
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <aside aria-label="Renting at UHC Tower" className="rounded-xl border border-slate-200 bg-surface p-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-brand-navy">Renting at UHC Tower</h2>
          <p className="mt-2 flex items-center gap-2 text-sm text-slate-700">
            <Icon name="mapPin" className="h-4 w-4 shrink-0 text-brand-blue" />
            CIPL Office, Sector 18, Noida, Uttar Pradesh
          </p>
          <p className="mt-4 border-t border-slate-200 pt-4 text-sm text-slate-700">
            Monthly rent includes a furnished room, shared reception, waiting lounge, housekeeping and Wi-Fi.
          </p>
          <a href="#facilities" className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-blue hover:underline">
            See building facilities <Icon name="arrowRight" className="h-4 w-4" />
          </a>
          <a href="#enquiry" className={`${secondary} mt-2 w-full`} onClick={() => setPreferredClinic("")}>Request a visit</a>
        </aside>
      </div>

      {children}

      <section id="enquiry" tabIndex={-1} aria-labelledby="enquiry-title" className="scroll-mt-24 border-b border-slate-200 bg-white py-14 md:py-16">
        <div className={`${container} grid gap-6 md:grid-cols-[1fr_1.5fr] md:gap-10`}>
          <div>
            <h2 id="enquiry-title" className="text-2xl leading-tight font-bold text-brand-navy">Plan a clinic visit</h2>
            <p className="mt-2 max-w-md text-sm text-slate-700">
              Tell the leasing team which room you&apos;re interested in and when you&apos;d like to visit.
            </p>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-slate-700">
              <li>Send your enquiry.</li>
              <li>Tour the room and shared facilities.</li>
              <li>Review the monthly agreement with the leasing team.</li>
            </ol>
            <Link href="/contact" className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-blue hover:underline">
              Contact UHC <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          </div>
          <EnquiryForm clinicSelection={{ slug: preferredClinic, onChange: setPreferredClinic }} />
        </div>
      </section>
    </>
  );
}
