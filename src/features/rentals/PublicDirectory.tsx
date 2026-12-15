"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { dateOnly, rupees, useQuery } from "./api";
import { PublicEnquiryForm } from "./PublicEnquiryForm";
import type { Page, PublicClinic } from "./types";
import { Pager, StatusPill, availabilityText } from "./ui";
import { ErrorBlock } from "@/features/appointments/ui";
import { errorText } from "./api";

const container = "mx-auto w-full max-w-7xl px-5 md:px-8";
const action = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold";
const primary = `${action} bg-brand-blue text-white hover:bg-brand-blue-dark`;
const secondary = `${action} border border-slate-300 bg-white text-brand-blue hover:border-brand-blue hover:bg-surface`;
const filter = "min-h-11 w-full rounded-md border border-slate-400 bg-white px-2.5 text-sm text-brand-navy";
const quickSearches = ["General practice", "Dermatology", "Dental"];

export function ClinicPhoto({ clinic, sizes, className = "" }: { clinic: PublicClinic; sizes: string; className?: string }) {
  const img = clinic.images[0];
  if (!img) return <div className={`grid place-items-center bg-surface text-slate-500 ${className}`}><Icon name="building" className="h-8 w-8" /></div>;
  // Served by the API from private storage through the same-origin proxy: no image optimiser in between.
  return <Image src={img.url} alt={img.alt} fill unoptimized sizes={sizes} className={`object-cover ${className}`} />;
}

/** Price is shown only when the clinic chose to show it; otherwise "Price on enquiry". The API never sends a hidden price. */
export function PriceLine({ clinic }: { clinic: PublicClinic }) {
  return clinic.show_price && clinic.rent_minor !== null
    ? <p className="text-sm whitespace-nowrap text-slate-600"><strong className="text-lg text-brand-navy">{rupees(clinic.rent_minor)}</strong> / month</p>
    : <p className="text-sm font-semibold text-slate-700">Price on enquiry</p>;
}

export function PublicDirectory({ address, children }: { address: string; children: ReactNode }) {
  const [input, setInput] = useState("");
  const [q, setQ] = useState("");
  const [availability, setAvailability] = useState("");
  const [floor, setFloor] = useState("");
  const [facility, setFacility] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [sort, setSort] = useState("available");
  const [page, setPage] = useState(1);
  const [clinicId, setClinicId] = useState("");

  const params = new URLSearchParams({ per_page: "5", page: String(page), sort });
  if (q) params.set("q", q);
  if (availability) params.set("availability", availability);
  if (floor) params.set("floor", floor);
  if (facility) params.append("facility[]", facility);
  if (specialty) params.set("specialty", specialty);
  const result = useQuery<Page<PublicClinic>>(`/clinics?${params}`);
  const all = useQuery<Page<PublicClinic>>("/clinics?per_page=50&sort=room");
  const facilities = useQuery<{ data: { id: string; name: string }[] }>("/facilities");
  const specialties = useQuery<{ data: { slug: string; name: string }[] }>("/specializations");
  const floors = useMemo(() => [...new Map((all.data?.data ?? []).map((c) => [c.floor_number, c.floor])).entries()].sort((a, b) => a[0] - b[0]), [all.data]);

  const change = (fn: () => void) => { fn(); setPage(1); };
  const filtered = !!(q || availability || floor || facility || specialty || sort !== "available");
  const reset = () => { setInput(""); setQ(""); setAvailability(""); setFloor(""); setFacility(""); setSpecialty(""); setSort("available"); setPage(1); };
  const search = (e: FormEvent) => { e.preventDefault(); change(() => setQ(input.trim())); };

  return (
    <>
      <section aria-labelledby="clinic-directory-title" className="relative overflow-hidden bg-brand-navy py-12 text-white sm:py-16 lg:py-20">
        <Image src="/clinics/building.webp" alt="" fill priority sizes="100vw" className="object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-navy via-brand-navy/85 to-brand-navy/40" aria-hidden="true" />
        <div className={`${container} relative`}>
          <div className="max-w-2xl">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-brand-teal"><Icon name="mapPin" className="h-4 w-4 shrink-0" /> {address}</p>
            <h1 id="clinic-directory-title" className="mt-3 text-[2.375rem] leading-[1.1] font-bold sm:text-5xl">Your own clinic, ready to start</h1>
            <p className="mt-4 max-w-lg text-lg text-blue-50">Professionally managed clinic spaces with appointment coordination and administrative support.</p>
            <a href="#facilities" className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white underline decoration-white/60 underline-offset-4 hover:decoration-white">
              Compare clinic types <Icon name="chevronDown" className="h-4 w-4" />
            </a>
            <form role="search" aria-label="Search clinic rooms" onSubmit={search} className="mt-7 grid gap-1.5 overflow-hidden rounded-xl bg-white p-1.5 text-brand-navy shadow-lg focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-white sm:grid-cols-[1fr_auto]">
              <label className="flex min-w-0 items-center gap-2.5 px-3.5 sm:px-4">
                <Icon name="search" className="h-5 w-5 shrink-0 text-slate-500" />
                <span className="sr-only">Search by clinic name or room number</span>
                <input type="search" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Clinic name or room number" className="min-h-12 min-w-0 flex-1 text-sm focus-visible:outline-offset-[-3px]" />
              </label>
              <button className="min-h-12 rounded-lg bg-brand-blue px-6 font-semibold text-white hover:bg-brand-blue-dark focus-visible:outline-offset-[-4px]">Search clinics</button>
            </form>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 text-sm">
              <span className="text-blue-100">Rooms set up for</span>
              {quickSearches.map((item) => (
                <button key={item} type="button" onClick={() => { setInput(item); change(() => setQ(item)); }} className="min-h-11 underline decoration-white/50 underline-offset-4 hover:decoration-white">{item}</button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="border-b border-slate-200 bg-surface">
        <div className={`${container} flex flex-wrap items-end gap-3 py-3 sm:gap-4`} role="group" aria-label="Clinic filters">
          <label className="min-w-0 flex-[1_1_8rem] text-xs font-semibold text-slate-700 sm:flex-none">Availability
            <select value={availability} onChange={(e) => change(() => setAvailability(e.target.value))} className={`${filter} mt-1 block sm:w-40`}>
              <option value="">Any availability</option><option value="available">Available now</option><option value="reserved">Reserved</option><option value="occupied">Occupied</option><option value="maintenance">Under maintenance</option>
            </select>
          </label>
          <label className="min-w-0 flex-[1_1_7rem] text-xs font-semibold text-slate-700 sm:flex-none">Floor
            <select value={floor} onChange={(e) => change(() => setFloor(e.target.value))} className={`${filter} mt-1 block sm:w-36`}>
              <option value="">Any floor</option>{floors.map(([n, label]) => <option key={n} value={n}>{label}</option>)}
            </select>
          </label>
          <label className="min-w-0 flex-[1_1_8rem] text-xs font-semibold text-slate-700 sm:flex-none">Facility
            <select value={facility} onChange={(e) => change(() => setFacility(e.target.value))} className={`${filter} mt-1 block sm:w-44`}>
              <option value="">Any facility</option>{facilities.data?.data.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          </label>
          <label className="min-w-0 flex-[1_1_8rem] text-xs font-semibold text-slate-700 sm:flex-none">Speciality
            <select value={specialty} onChange={(e) => change(() => setSpecialty(e.target.value))} className={`${filter} mt-1 block sm:w-44`}>
              <option value="">Any speciality</option>{specialties.data?.data.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
            </select>
          </label>
          <label className="min-w-0 flex-[1_1_9rem] text-xs font-semibold text-slate-700 sm:ml-auto sm:flex-none">Sort by
            <select value={sort} onChange={(e) => change(() => setSort(e.target.value))} className={`${filter} mt-1 block sm:w-44`}>
              <option value="available">Available first</option><option value="rent_low">Lowest rent</option><option value="rent_high">Highest rent</option><option value="largest">Largest room</option><option value="room">Room number</option>
            </select>
          </label>
        </div>
      </div>

      <div className={`${container} grid items-start gap-6 py-7 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-8 lg:py-9`}>
        <section id="clinics" aria-labelledby="clinic-results" className="min-w-0 scroll-mt-24">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
            <div aria-live="polite" aria-atomic="true">
              <h2 id="clinic-results" className="text-2xl leading-tight font-bold text-brand-navy">
                {result.data ? `${result.data.meta.total} ${result.data.meta.total === 1 ? "clinic" : "clinics"}` : "Explore clinic spaces"}
              </h2>
              <p className="mt-1 text-sm text-slate-600">{q ? <>Results for <strong className="break-all">&ldquo;{q}&rdquo;</strong></> : "Furnished rooms for monthly rent. Availability is shown for today; confirm dates with us."}</p>
            </div>
            {filtered && <button type="button" onClick={reset} className="min-h-11 text-sm font-semibold text-brand-blue hover:underline">Clear filters</button>}
          </div>

          {result.error ? (
            <ErrorBlock message={errorText(result.error, "The clinics could not be loaded.")} onRetry={result.reload} />
          ) : !result.data ? (
            <div role="status" className="rounded-lg border border-slate-200 p-6 text-slate-600">Loading clinics…</div>
          ) : result.data.data.length === 0 ? (
            <div className="rounded-lg border border-slate-200 p-6">
              <p className="font-bold text-brand-navy">No rooms match your search</p>
              <p className="mt-1 text-sm text-slate-600">Try another clinic, speciality, floor or availability, or <a href="#enquiry" className="font-semibold text-brand-blue underline">tell us what you need</a>.</p>
            </div>
          ) : (
            <>
              <ul className="space-y-4">
                {result.data.data.map((clinic) => {
                  const available = clinic.availability.status === "available";
                  return (
                    <li key={clinic.id} className="grid overflow-hidden rounded-xl border border-slate-200 bg-white sm:grid-cols-[14rem_minmax(0,1fr)] md:grid-cols-[16rem_minmax(0,1fr)_auto]">
                      <div className="relative aspect-[4/3] sm:row-span-2 sm:aspect-auto sm:min-h-44 md:row-span-1">
                        <ClinicPhoto clinic={clinic} sizes="(max-width: 639px) 100vw, 256px" className={available ? "" : "grayscale-[40%]"} />
                        <span className="absolute top-3 left-3"><StatusPill status={clinic.availability.status} /></span>
                      </div>
                      <div className="min-w-0 p-4 sm:p-5">
                        <h3 className="text-xl leading-tight font-bold text-brand-navy"><Link href={`/clinics/${clinic.slug}`} className="hover:underline">{clinic.title}</Link></h3>
                        <p className="mt-1 text-sm text-slate-600">{clinic.floor} · Room {clinic.room_number} · {Number(clinic.area_sqft)} sq ft</p>
                        {clinic.availability.available_from && <p className="mt-1 text-sm text-slate-600">{availabilityText(clinic.availability, dateOnly)}</p>}
                        {clinic.specialties.length > 0 && <p className="mt-3 text-sm text-slate-800"><span className="text-slate-500">Suits:</span> <span className="font-medium">{clinic.specialties.map((s) => s.name).join(", ")}</span></p>}
                        <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600">
                          {clinic.facilities.map((f) => <li key={f.id} className="flex items-center gap-1"><Icon name="check" className="h-3.5 w-3.5 shrink-0 text-brand-blue" />{f.name}</li>)}
                        </ul>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-4 py-3 sm:col-start-2 sm:px-5 md:col-start-auto md:flex-col md:items-end md:justify-center md:border-t-0 md:border-l md:py-5">
                        <PriceLine clinic={clinic} />
                        <div className="flex gap-2">
                          <Link href={`/clinics/${clinic.slug}`} className={secondary}>Details</Link>
                          <a href="#enquiry" aria-label={`Enquire about ${clinic.title}`} onClick={() => setClinicId(clinic.id)} className={primary}>{available ? "Enquire" : "Ask about dates"}</a>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <Pager meta={result.data.meta} onPage={(p) => { setPage(p); document.getElementById("clinics")?.scrollIntoView(); }} />
            </>
          )}
        </section>

        <aside aria-label="Renting at UHC" className="rounded-xl border border-slate-200 bg-surface p-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-brand-navy">Renting at UHC</h2>
          <p className="mt-2 flex items-center gap-2 text-sm text-slate-700"><Icon name="mapPin" className="h-4 w-4 shrink-0 text-brand-blue" />{address}</p>
          <p className="mt-4 border-t border-slate-200 pt-4 text-sm text-slate-700">Rooms are rented by the month under a written agreement signed with our team. An enquiry does not reserve a room.</p>
          <a href="#facilities" className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-blue hover:underline">Compare clinic types <Icon name="arrowRight" className="h-4 w-4" /></a>
          <a href="#enquiry" className={`${secondary} mt-2 w-full`} onClick={() => setClinicId("")}>Request a visit</a>
        </aside>
      </div>

      {children}

      <section id="enquiry" tabIndex={-1} aria-labelledby="enquiry-title" className="relative isolate scroll-mt-24 overflow-hidden bg-brand-navy py-10 md:py-12">
        <Image src="/home/banner-practice.webp" alt="" fill sizes="100vw" className="-z-20 object-cover" />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-navy via-brand-navy/95 to-brand-navy/80" />
        <div className={`${container} grid items-center gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-12`}>
          <div className="text-white">
            <h2 id="enquiry-title" className="text-2xl leading-tight font-bold md:text-[1.75rem]">Plan a clinic visit</h2>
            <p className="mt-2 max-w-md text-sm text-blue-100">Send your contact details and the leasing team will help you find a room or arrange a visit.</p>
            <ol className="mt-5 space-y-3 text-sm">
              {["Send your enquiry.", "Tour the room and shared facilities.", "Review the monthly agreement with the leasing team."].map((step, i) => (
                <li key={step} className="flex items-center gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-brand-teal text-xs font-bold text-brand-teal">{i + 1}</span>
                  <span className="text-blue-50">{step}</span>
                </li>
              ))}
            </ol>
            <Link href="/contact" className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-teal hover:underline">Contact UHC <Icon name="arrowRight" className="h-4 w-4" /></Link>
          </div>
          <PublicEnquiryForm clinicId={clinicId} onClinicChange={setClinicId} />
        </div>
      </section>
    </>
  );
}
