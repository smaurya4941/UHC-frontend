"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { ApiError } from "@/lib/api";
import { ErrorBlock } from "@/features/appointments/ui";
import { ymd } from "@/features/appointments/format";
import { dateOnly, errorText, exclusiveEnd, useQuery } from "./api";
import { PriceLine } from "./PublicClinicSummary";
import { PublicEnquiryForm } from "./PublicEnquiryForm";
import type { PublicClinic } from "./types";
import { availabilityText, inputClass, Labelled, StatusPill } from "./ui";

const container = "mx-auto w-full max-w-7xl px-5 md:px-8";

export function PublicClinicDetail({ slug }: { slug: string }) {
  const [from, setFrom] = useState("");
  const [last, setLast] = useState("");
  const [checked, setChecked] = useState<{ from: string; to: string } | null>(null);
  const [shot, setShot] = useState(0);
  const path = `/clinics/${encodeURIComponent(slug)}${checked ? `?from=${checked.from}&to=${checked.to}` : ""}`;
  const q = useQuery<{ data: PublicClinic }>(path);
  const clinic = q.data?.data;
  const clinicId = clinic?.id;

  useEffect(() => {
    // The enquiry form mounts after the clinic request, so the anchor may not exist on entry.
    if (clinicId && !checked && window.location.hash === "#enquiry") {
      document.getElementById("enquiry")?.scrollIntoView();
    }
  }, [checked, clinicId]);

  if (q.error instanceof ApiError && q.error.status === 404) {
    return (
      <div className={`${container} py-16`}>
        <h1 className="text-3xl font-bold text-brand-navy">This clinic is not available</h1>
        <p className="mt-2 text-slate-700">It may have been taken off the list. <Link href="/clinics" className="font-semibold text-brand-blue underline">See all clinics</Link>.</p>
      </div>
    );
  }
  if (q.error && !clinic) return <div className={`${container} py-12`}><ErrorBlock message={errorText(q.error, "The clinic could not be loaded.")} onRetry={q.reload} /></div>;
  if (!clinic) return <div role="status" className={`${container} py-16 text-slate-600`}>Loading clinic…</div>;

  const img = clinic.images[Math.min(shot, clinic.images.length - 1)];
  const today = ymd(new Date());
  const canCheck = from && last && last >= from;

  return (
    <>
      <div className={`${container} pt-6`}>
        <Link href="/clinics" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-brand-blue hover:underline">← All clinics</Link>
      </div>
      <div className={`${container} grid gap-8 py-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]`}>
        <section aria-label="Photos">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface">
            {img ? <Image src={img.url} alt={img.alt} fill unoptimized priority sizes="(max-width: 1023px) 100vw, 60vw" className="object-cover" /> : <div className="grid h-full place-items-center text-slate-500"><Icon name="building" className="h-10 w-10" /></div>}
          </div>
          {clinic.images.length > 1 && (
            <ul className="mt-3 flex gap-2 overflow-x-auto" aria-label="Choose a photo">
              {clinic.images.map((im, i) => (
                <li key={im.id}>
                  <button type="button" onClick={() => setShot(i)} aria-label={`Photo ${i + 1}: ${im.alt}`} aria-current={i === shot} className={`relative block h-16 w-24 overflow-hidden rounded-md ring-2 ${i === shot ? "ring-brand-blue" : "ring-transparent"}`}>
                    <Image src={im.url} alt="" fill unoptimized sizes="96px" className="object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="clinic-title">
          <StatusPill status={clinic.availability.status} />
          <h1 id="clinic-title" className="mt-2 text-3xl leading-tight font-bold text-brand-navy">{clinic.title}</h1>
          <p className="mt-1 text-slate-600">{clinic.floor} · Room {clinic.room_number} · {Number(clinic.area_sqft)} sq ft{clinic.furnishing ? ` · ${clinic.furnishing}` : ""}</p>
          <p className="mt-1 text-sm text-slate-600">{clinic.building.name}, {clinic.building.address}</p>
          {clinic.availability.available_from && <p className="mt-2 text-sm font-semibold text-slate-800">{availabilityText(clinic.availability, dateOnly)}</p>}
          <div className="mt-4 rounded-lg border border-slate-200 bg-surface p-4"><PriceLine clinic={clinic} /></div>
          {clinic.description && <p className="mt-4 whitespace-pre-line text-slate-700">{clinic.description}</p>}
          {clinic.facilities.length > 0 && (
            <>
              <h2 className="mt-5 text-lg font-bold text-brand-navy">Facilities</h2>
              <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">{clinic.facilities.map((f) => <li key={f.id} className="flex items-center gap-2 text-sm text-slate-800"><Icon name="check" className="h-4 w-4 text-brand-blue" />{f.name}</li>)}</ul>
            </>
          )}
          {clinic.specialties.length > 0 && <p className="mt-4 text-sm text-slate-800"><span className="text-slate-500">Suits:</span> <span className="font-medium">{clinic.specialties.map((s) => s.name).join(", ")}</span></p>}

          <form onSubmit={(e) => { e.preventDefault(); if (canCheck) setChecked({ from, to: exclusiveEnd(last) }); }} className="mt-6 rounded-lg border border-slate-200 p-4">
            <h2 className="text-lg font-bold text-brand-navy">Check your dates</h2>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <Labelled label="Rental starts"><input type="date" min={today} value={from} onChange={(e) => setFrom(e.target.value)} className={inputClass} /></Labelled>
              <Labelled label="Last day of rental"><input type="date" min={from || today} value={last} onChange={(e) => setLast(e.target.value)} className={inputClass} /></Labelled>
            </div>
            <button disabled={!canCheck} className="mt-3 min-h-11 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-brand-navy hover:border-brand-blue disabled:opacity-60">Check these dates</button>
            {clinic.period_free !== undefined && checked && (
              <p role="status" className={`mt-3 text-sm font-semibold ${clinic.period_free ? "text-emerald-800" : "text-amber-900"}`}>
                {clinic.period_free ? "These dates look free right now. This is not a reservation: send an enquiry and we will confirm." : "These dates are not free. Send an enquiry and we will suggest other dates or rooms."}
              </p>
            )}
          </form>
        </section>
      </div>

      <section id="enquiry" aria-labelledby="enquiry-title" className="scroll-mt-24 border-t border-slate-200 bg-white py-12">
        <div className={`${container} grid gap-6 md:grid-cols-[1fr_1.5fr] md:gap-10`}>
          <div>
            <h2 id="enquiry-title" className="text-2xl leading-tight font-bold text-brand-navy">Send a rental enquiry</h2>
            <p className="mt-2 max-w-md text-sm text-slate-700">Our leasing team will contact you to arrange a visit and talk through the terms. An enquiry does not reserve {clinic.title}; the room is committed only after a written agreement is signed with us.</p>
          </div>
          <PublicEnquiryForm clinic={clinic} />
        </div>
      </section>
    </>
  );
}
