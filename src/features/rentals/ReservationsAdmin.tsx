"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Field } from "@/components/ui/Field";
import { useClock } from "@/features/appointments/api";
import { addDays, ymd } from "@/features/appointments/format";
import { ConfirmDialog, EmptyState, ErrorBlock, LoadingBlock, PageHeading, SectionCard } from "@/features/appointments/ui";
import { dateTime, errorText, exclusiveEnd, newKey, period, send, useQuery } from "./api";
import type { AdminClinic, Enquiry, Page, Reservation } from "./types";
import { DataTable, ErrorPanel, inputClass, Labelled, Pager, SecondaryButton, StatusPill, SubmitButton, useRun } from "./ui";

function Countdown({ iso, now }: { iso: string; now: number | null }) {
  if (now === null) return null;
  const ms = new Date(iso).getTime() - now;
  if (ms <= 0) return <span className="text-slate-500">expired</span>;
  const mins = Math.ceil(ms / 60000);
  const text = mins >= 60 * 24 ? `${Math.floor(mins / 1440)} d ${Math.floor((mins % 1440) / 60)} h left` : mins >= 60 ? `${Math.floor(mins / 60)} h ${mins % 60} min left` : `${mins} min left`;
  return <span className={mins <= 30 ? "font-semibold text-amber-800" : "text-slate-600"}>{text}</span>;
}

function CreateReservation({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const sp = useSearchParams();
  const clinics = useQuery<Page<AdminClinic>>("/admin/clinics?per_page=100");
  const enquiries = useQuery<Page<Enquiry>>("/admin/enquiries?per_page=100");
  const [clinicId, setClinicId] = useState(sp.get("clinic") ?? "");
  const [enquiryId, setEnquiryId] = useState(sp.get("enquiry") ?? "");
  const [start, setStart] = useState(ymd(new Date()));
  const [last, setLast] = useState(addDays(ymd(new Date()), 7));
  const { busy, error, run } = useRun();
  // One Idempotency-Key per intention: kept for a retry of the same form, renewed when any field changes.
  const [key, setKey] = useState(() => newKey());
  const renew = () => setKey(newKey());
  const body = { clinic_id: Number(clinicId), enquiry_id: Number(enquiryId), starts_on: start, ends_on: last ? exclusiveEnd(last) : "" };
  const open = enquiries.data?.data.filter((e) => e.status !== "rejected" && e.status !== "withdrawn") ?? [];
  return (
    <SectionCard title="Hold a clinic">
      <p className="text-sm text-slate-600">A hold keeps the dates for one applicant for a short time (set in settings). It is not a tenancy: when it runs out the clinic is free again.</p>
      <form className="mt-4 space-y-4" onSubmit={(ev) => { ev.preventDefault(); void run(async () => { await send("POST", "/admin/reservations", body, key); onDone(); }); }}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Labelled label="Clinic"><select value={clinicId} onChange={(e) => { renew(); setClinicId(e.target.value); }} required className={inputClass}><option value="">Choose a clinic</option>{clinics.data?.data.map((c) => <option key={c.id} value={c.id}>{c.title} · {c.room_number}</option>)}</select></Labelled>
          <Labelled label="Applicant (enquiry)"><select value={enquiryId} onChange={(e) => { renew(); setEnquiryId(e.target.value); }} required className={inputClass}><option value="">Choose an enquiry</option>{open.map((e) => <option key={e.id} value={e.id}>{e.name} · {e.reference}</option>)}</select></Labelled>
          <Field label="First day" type="date" value={start} onChange={(e) => { renew(); setStart(e.target.value); }} required />
          <Field label="Last day (included)" type="date" value={last} min={start} onChange={(e) => { renew(); setLast(e.target.value); }} required />
        </div>
        <ErrorPanel error={error} />
        <div className="flex gap-2"><SubmitButton busy={busy}>Place hold</SubmitButton><SecondaryButton onClick={onCancel}>Cancel</SecondaryButton></div>
      </form>
    </SectionCard>
  );
}

export function ReservationsAdmin() {
  const sp = useSearchParams();
  const [status, setStatus] = useState("active");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(sp.get("new") === "1");
  const [rel, setRel] = useState<Reservation | null>(null);
  const now = useClock(30_000);
  const list = useQuery<Page<Reservation>>(`/admin/reservations?page=${page}&per_page=20${status ? `&status=${status}` : ""}`, { pollMs: 60_000 });
  return (
    <div className="space-y-6">
      <PageHeading title="Holds" subtitle="Short, temporary reservations while an applicant decides." action={!creating && <SecondaryButton onClick={() => setCreating(true)}>Place a hold</SecondaryButton>} />
      {creating && <CreateReservation onCancel={() => setCreating(false)} onDone={() => { setCreating(false); list.reload(); }} />}
      <Labelled label="Status" className="max-w-xs"><select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={inputClass}><option value="">All</option><option value="active">Active</option><option value="converted">Converted to tenancy</option><option value="released">Released</option><option value="expired">Expired</option></select></Labelled>
      {list.error ? <ErrorBlock message={errorText(list.error)} onRetry={list.reload} /> : !list.data ? <LoadingBlock label="Loading holds…" /> : list.data.data.length === 0 ? (
        <EmptyState image="/clinics/waiting-lounge.webp" alt="The clinic waiting lounge" title="No holds here" />
      ) : (
        <>
          <DataTable caption="Holds" head={["Clinic", "Applicant", "Dates", "Status", "Expires", "Actions"]}>
            {list.data.data.map((r) => {
              const live = r.status === "active" && now !== null && new Date(r.expires_at).getTime() > now;
              return (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-semibold">{r.clinic?.title}<div className="text-xs font-normal text-slate-500">{r.clinic?.room_number}</div></td>
                  <td className="px-4 py-3">{r.enquiry ? <Link href={`/admin/enquiries/${r.enquiry_id}`} className="text-brand-blue hover:underline">{r.enquiry.name}</Link> : "–"}</td>
                  <td className="px-4 py-3">{period(r.starts_on, r.ends_on)}</td>
                  <td className="px-4 py-3"><StatusPill status={live || r.status !== "active" ? r.status : "expired"} /></td>
                  <td className="px-4 py-3">{r.status === "active" ? <><Countdown iso={r.expires_at} now={now} /><div className="text-xs text-slate-500">{dateTime(r.expires_at)}</div></> : "–"}</td>
                  <td className="px-4 py-3">{live && <div className="flex flex-wrap gap-2"><SecondaryButton onClick={() => setRel(r)}>Release…</SecondaryButton><Link href={`/admin/allocations?new=1&reservation=${r.id}&enquiry=${r.enquiry_id}&clinic=${r.clinic_id}&start=${r.starts_on}&end=${r.ends_on}`} className="inline-flex min-h-11 items-center rounded-md bg-brand-blue px-4 text-sm font-semibold text-white hover:bg-brand-blue-dark">Allocate</Link></div>}</td>
                </tr>
              );
            })}
          </DataTable>
          <Pager meta={list.data.meta} onPage={setPage} />
        </>
      )}
      <ConfirmDialog open={!!rel} onClose={() => setRel(null)} danger title="Release this hold?" confirmLabel="Release hold" reason={{ label: "Reason", required: true }}
        onConfirm={async ({ reason }) => { await send("POST", `/admin/reservations/${rel!.id}/release`, { reason }).catch((e) => { throw new Error(errorText(e)); }); setRel(null); list.reload(); }}>
        <p className="mt-2 text-sm text-slate-600">The clinic becomes free for these dates straight away.</p>
      </ConfirmDialog>
    </div>
  );
}
