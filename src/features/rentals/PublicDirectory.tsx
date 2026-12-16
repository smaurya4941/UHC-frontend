"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ErrorBlock } from "@/features/appointments/ui";
import { errorText, useQuery } from "./api";
import { ClinicListingCard } from "./ClinicListingCard";
import { enquiryHeadingClass, enquiryPanelClass, PublicEnquiryForm } from "./PublicEnquiryForm";
import type { Page, PublicClinic } from "./types";
import { Pager } from "./ui";

const container = "mx-auto w-full max-w-7xl px-5 md:px-8";
const previewSize = 5;
const fullPageSize = 50;
const visitSteps = [
  { icon: "file", title: "Send an enquiry", text: "Tell us what you need for your practice." },
  { icon: "building", title: "Tour the clinic", text: "See the room and shared facilities with our leasing team." },
  { icon: "check", title: "Review the agreement", text: "Confirm your dates, rent and monthly rental terms." },
] as const;

export function PublicDirectory({ address, children }: { address: string; children: ReactNode }) {
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);
  const [clinic, setClinic] = useState<PublicClinic | null>(null);
  const pageSize = showAll ? fullPageSize : previewSize;
  const result = useQuery<Page<PublicClinic>>(`/clinics?per_page=${pageSize}&page=${page}&sort=available`);
  const all = useQuery<Page<PublicClinic>>("/clinics?per_page=50&sort=room");

  const scrollToClinics = () => document.getElementById("clinics")?.scrollIntoView();
  const changeView = (expanded: boolean) => {
    setShowAll(expanded);
    setPage(1);
    document.getElementById("clinic-results")?.focus({ preventScroll: true });
    scrollToClinics();
  };

  return (
    <>
      <section aria-labelledby="clinic-directory-title" className="relative isolate overflow-hidden bg-brand-navy text-white">
        <Image src="/clinics/building.webp" alt="" fill preload sizes="100vw" className="-z-20 object-cover object-[65%_center]" />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-brand-navy/95 via-brand-navy/80 to-brand-navy/35 md:bg-linear-to-r md:to-brand-navy/15" />
        <div className={`${container} flex min-h-[27rem] items-end py-12 sm:min-h-[30rem] md:items-center md:py-16`}>
          <div className="max-w-[34rem]">
            <p className="flex items-center gap-2 text-sm font-medium text-blue-50"><Icon name="mapPin" className="size-4 shrink-0 text-brand-teal" /> {address}</p>
            <h1 id="clinic-directory-title" className="mt-4 text-[2.375rem] leading-[1.05] font-bold text-balance sm:text-5xl lg:text-[3.5rem]">Grow your clinic, no setup cost</h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-blue-50 sm:text-lg">Rent a furnished clinic by the month, with reception, appointment coordination and administrative support.</p>
            <a href="#enquiry" onClick={() => setClinic(null)} className={buttonClasses("white", "lg", "mt-6")}>
              <Icon name="calendar" className="size-5" /> Request a visit
            </a>
          </div>
        </div>
      </section>

      <section id="clinics" aria-labelledby="clinic-results" className="scroll-mt-24 bg-linear-to-b from-white to-surface py-10 md:py-14">
        <div className={container}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <h2 id="clinic-results" tabIndex={-1} className="text-[1.75rem] leading-tight font-bold text-brand-navy md:text-[2.125rem]">Explore clinic spaces</h2>
            <a href="#facilities" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-blue hover:underline">
              Compare clinic types <Icon name="arrowRight" className="size-4 shrink-0" />
            </a>
          </div>
          {result.error ? (
            <ErrorBlock message={errorText(result.error, "The clinics could not be loaded.")} onRetry={result.reload} />
          ) : !result.data ? (
            <div role="status" className="rounded-2xl bg-white p-6 text-slate-600">Loading clinics…</div>
          ) : result.data.data.length === 0 ? (
            <div className="rounded-2xl bg-white p-6 shadow-soft">
              <p className="font-bold text-brand-navy">No clinics are currently listed</p>
              <p className="mt-1 text-sm text-slate-600"><a href="#enquiry" onClick={() => setClinic(null)} className="font-semibold text-brand-blue underline">Tell our leasing team what you need</a> to ask about upcoming availability.</p>
            </div>
          ) : (
            <>
              <ul role="list" className={`grid gap-4 ${showAll
                ? "sm:grid-cols-2 lg:grid-cols-5"
                : "-mx-2 grid-flow-col auto-cols-[min(78vw,17rem)] snap-x snap-mandatory overflow-x-auto scroll-px-2 px-2 pb-3 lg:mx-0 lg:grid-flow-row lg:grid-cols-5 lg:overflow-visible lg:px-0"
              }`}>
                {result.data.data.map((room) => <ClinicListingCard key={room.id} clinic={room} onEnquire={setClinic} />)}
              </ul>
              {showAll && (
                <Pager meta={result.data.meta} onPage={(p) => { setPage(p); scrollToClinics(); }} />
              )}
              {(showAll || result.data.meta.total > previewSize) && (
                <div className="mt-5 flex justify-center">
                  <Button type="button" variant="secondary" onClick={() => changeView(!showAll)}>
                    {showAll ? "Show fewer clinics" : "Show all clinics"} <Icon name={showAll ? "arrowLeft" : "arrowRight"} className="size-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {children}

      <section id="enquiry" tabIndex={-1} aria-labelledby="enquiry-title" className="scroll-mt-24 bg-linear-to-b from-white to-surface py-12 md:py-16">
        <div className={`${container} grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-6`}>
          <div className={enquiryPanelClass}>
            <h2 id="enquiry-title" className={enquiryHeadingClass}>Plan a clinic visit</h2>
            <ol role="list" className="mt-5 space-y-3">
              {visitSteps.map(({ icon, title, text }) => (
                <li key={title} className="flex items-start gap-3 rounded-2xl bg-surface p-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-brand-teal-dark"><Icon name={icon} className="size-5" /></span>
                  <div>
                    <h3 className="font-semibold text-brand-navy">{title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-auto pt-5">
              <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 sm:min-h-20 sm:flex-row sm:items-center sm:gap-4">
                <p className="flex-1 text-sm leading-5 text-slate-600">An enquiry does not reserve a room. Your rental is confirmed when the agreement is signed.</p>
                <Link href="/contact" className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-blue hover:underline">Contact UHC <Icon name="arrowRight" className="size-4" /></Link>
              </div>
            </div>
          </div>
          <PublicEnquiryForm clinic={clinic} clinicOptions={all.data?.data ?? []} onClinicChange={setClinic} />
        </div>
      </section>
    </>
  );
}
