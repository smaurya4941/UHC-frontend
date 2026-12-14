"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Field } from "@/components/ui/Field";
import { addDays, ymd } from "@/features/appointments/format";
import { ConfirmDialog, EmptyState, ErrorBlock, LoadingBlock, PageHeading, SectionCard } from "@/features/appointments/ui";
import { dateOnly, errorText, exclusiveEnd, fromPaise, lastDay, newKey, period, rupees, send, toPaise, useQuery } from "./api";
import type { AdminClinic, Allocation, Enquiry, Page, Tenant } from "./types";
import { DataTable, ErrorPanel, inputClass, Labelled, Pager, SecondaryButton, StatusPill, SubmitButton, textareaClass, useRun } from "./ui";

function CreateAllocation({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const sp = useSearchParams();
  const clinics = useQuery<Page<AdminClinic>>("/admin/clinics?per_page=100");
  const tenants = useQuery<Page<Tenant>>("/admin/tenants?per_page=100&verified=1");
  const enquiries = useQuery<Page<Enquiry>>("/admin/enquiries?per_page=100&status=accepted");
  const today = ymd(new Date());
  const [clinicId, setClinicId] = useState(sp.get("clinic") ?? "");
  const [tenantId, setTenantId] = useState("");
  const [enquiryId, setEnquiryId] = useState(sp.get("enquiry") ?? "");
  const reservationId = sp.get("reservation") ?? "";
  const [start, setStart] = useState(sp.get("start") ?? today);
  const [last, setLast] = useState(sp.get("end") ? lastDay(sp.get("end")!) : addDays(today, 364));
  const [rent, setRent] = useState("");
  const [deposit, setDeposit] = useState("");
  const [inclusions, setInclusions] = useState("");
  const [agreementRef, setAgreementRef] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [reason, setReason] = useState("");
  const { busy, error, run } = useRun();
  // One Idempotency-Key per intention: kept for a retry of the same form, renewed when any field changes.
  const [key, setKey] = useState(() => newKey());
  const renew = () => setKey(newKey());
  const backdated = start < today;
  const body = {
    clinic_id: Number(clinicId), tenant_id: Number(tenantId),
    enquiry_id: enquiryId ? Number(enquiryId) : null, reservation_id: reservationId ? Number(reservationId) : null,
    starts_on: start, ends_on: last ? exclusiveEnd(last) : "", rent_minor: toPaise(rent), deposit_minor: toPaise(deposit),
    inclusions, agreement_reference: agreementRef, agreement_confirmed: confirmed, reason: reason || null,
  };
  const notAccepted = !!enquiryId && enquiries.data != null && !enquiries.data.data.some((e) => e.id === enquiryId);
  return (
    <SectionCard title="Allocate a clinic">
      <p className="text-sm text-slate-600">The legal agreement is signed outside this system. Here you record that it exists and its reference. The tenant must be verified, and the enquiry accepted.</p>
      <form className="mt-4 space-y-4" onSubmit={(ev) => { ev.preventDefault(); if (body.rent_minor === null || body.deposit_minor === null) return; void run(async () => { await send("POST", "/admin/allocations", body, key); onDone(); }); }}>
        <div className="grid gap-3 sm:grid-cols-3">
          <Labelled label="Clinic"><select value={clinicId} onChange={(e) => { renew(); setClinicId(e.target.value); }} required className={inputClass}><option value="">Choose a clinic</option>{clinics.data?.data.map((c) => <option key={c.id} value={c.id}>{c.title} · {c.room_number}</option>)}</select></Labelled>
          <Labelled label="Verified tenant" hint="Only verified tenants are listed."><select value={tenantId} onChange={(e) => { renew(); setTenantId(e.target.value); }} required className={inputClass}><option value="">Choose a tenant</option>{tenants.data?.data.map((t) => <option key={t.id} value={t.id}>{t.name} · {t.phone}</option>)}</select></Labelled>
          <Labelled label="Accepted enquiry"><select value={enquiryId} onChange={(e) => { renew(); setEnquiryId(e.target.value); }} className={inputClass}><option value="">None</option>{enquiries.data?.data.map((e) => <option key={e.id} value={e.id}>{e.name} · {e.reference}</option>)}</select></Labelled>
          <Field label="First day" type="date" value={start} onChange={(e) => { renew(); setStart(e.target.value); }} required />
          <Field label="Last day (included)" type="date" value={last} min={start} onChange={(e) => { renew(); setLast(e.target.value); }} required />
          <Field label="Monthly rent (₹)" inputMode="decimal" value={rent} onChange={(e) => { renew(); setRent(e.target.value); }} required error={rent && toPaise(rent) === null ? "Enter an amount like 45000 or 45000.50" : undefined} />
          <Field label="Security deposit (₹)" inputMode="decimal" value={deposit} onChange={(e) => { renew(); setDeposit(e.target.value); }} required error={deposit && toPaise(deposit) === null ? "Enter an amount" : undefined} />
          <Field className="sm:col-span-2" label="Agreement reference" value={agreementRef} onChange={(e) => { renew(); setAgreementRef(e.target.value); }} required hint="Your own reference for the signed paper agreement." />
        </div>
        {reservationId && <p className="text-sm text-slate-600">This tenancy converts hold #{reservationId}.</p>}
        {notAccepted && <p className="text-sm text-amber-800">That enquiry is not accepted yet, so the allocation will be refused. Accept it on the enquiry page first.</p>}
        <Labelled label="What the rent includes"><textarea value={inclusions} onChange={(e) => { renew(); setInclusions(e.target.value); }} rows={3} required minLength={2} className={textareaClass} /></Labelled>
        {backdated && <Labelled label="Reason for a start date in the past" hint="Required for backdated tenancies."><textarea value={reason} onChange={(e) => { renew(); setReason(e.target.value); }} rows={2} required className={textareaClass} /></Labelled>}
        <label className="flex items-start gap-3 text-sm text-brand-navy"><input type="checkbox" checked={confirmed} onChange={(e) => { renew(); setConfirmed(e.target.checked); }} required className="mt-0.5 h-5 w-5 accent-[#075da5]" /><span>I confirm the offline rental agreement has been signed.</span></label>
        <ErrorPanel error={error} />
        <div className="flex gap-2"><SubmitButton busy={busy}>Create tenancy</SubmitButton><SecondaryButton onClick={onCancel}>Cancel</SecondaryButton></div>
      </form>
    </SectionCard>
  );
}

type Act = { kind: "amend" | "cancel" | "terminate"; a: Allocation };

export function AllocationsAdmin() {
  const sp = useSearchParams();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(sp.get("new") === "1");
  const [act, setAct] = useState<Act | null>(null);
  const [rent, setRent] = useState("");
  const [deposit, setDeposit] = useState("");
  const [incl, setIncl] = useState("");
  const [endDay, setEndDay] = useState("");
  const [review, setReview] = useState<number | null>(null);
  const list = useQuery<Page<Allocation>>(`/admin/allocations?page=${page}&per_page=20${status ? `&status=${status}` : ""}`);
  function open(kind: Act["kind"], a: Allocation) {
    setRent(fromPaise(a.rent_minor)); setDeposit(fromPaise(a.deposit_minor)); setIncl(a.inclusions); setEndDay(kind === "terminate" ? ymd(new Date()) : a.last_day); setAct({ kind, a });
  }
  return (
    <div className="space-y-6">
      <PageHeading title="Tenancies" subtitle="Clinics allocated to tenants, with the rent and the offline agreement reference." action={!creating && <SecondaryButton onClick={() => setCreating(true)}>Allocate a clinic</SecondaryButton>} />
      {review !== null && review > 0 && <p role="status" className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">{review} consultation appointment{review === 1 ? "" : "s"} in this clinic after the new end date need review. Check the appointments list.</p>}
      {creating && <CreateAllocation onCancel={() => setCreating(false)} onDone={() => { setCreating(false); list.reload(); }} />}
      <Labelled label="Status" className="max-w-xs"><select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={inputClass}><option value="">All</option><option value="active">Active now</option><option value="scheduled">Starts later</option><option value="ended">Ended</option><option value="terminated">Terminated early</option><option value="cancelled">Cancelled</option></select></Labelled>
      {list.error ? <ErrorBlock message={errorText(list.error)} onRetry={list.reload} /> : !list.data ? <LoadingBlock label="Loading tenancies…" /> : list.data.data.length === 0 ? (
        <EmptyState image="/clinics/waiting-lounge.webp" alt="The clinic waiting lounge" title="No tenancies here" />
      ) : (
        <>
          <DataTable caption="Tenancies" head={["Clinic", "Tenant", "Dates", "Rent / deposit", "Agreement", "Status", "Actions"]}>
            {list.data.data.map((a) => {
              const live = a.status === "scheduled" || a.status === "active";
              return (
                <tr key={a.id}>
                  <td className="px-4 py-3 font-semibold">{a.clinic?.title}<div className="text-xs font-normal text-slate-500">{a.clinic?.room_number}</div></td>
                  <td className="px-4 py-3">{a.tenant?.name}<div className="text-xs text-slate-500">{a.tenant?.phone}</div></td>
                  <td className="px-4 py-3">{period(a.starts_on, a.ends_on)}{a.effective_end && <div className="text-xs text-amber-800">Ended early: last day {dateOnly(lastDay(a.effective_end))}</div>}</td>
                  <td className="px-4 py-3">{rupees(a.rent_minor)} / month<div className="text-xs text-slate-500">Deposit {rupees(a.deposit_minor)}</div></td>
                  <td className="px-4 py-3">{a.agreement_reference}</td>
                  <td className="px-4 py-3"><StatusPill status={a.status} /></td>
                  <td className="px-4 py-3">{live && <div className="flex flex-wrap gap-2"><SecondaryButton onClick={() => open("amend", a)}>Amend…</SecondaryButton>{a.status === "scheduled" ? <SecondaryButton onClick={() => open("cancel", a)}>Cancel…</SecondaryButton> : <SecondaryButton onClick={() => open("terminate", a)}>End early…</SecondaryButton>}</div>}</td>
                </tr>
              );
            })}
          </DataTable>
          <Pager meta={list.data.meta} onPage={setPage} />
        </>
      )}
      <ConfirmDialog open={act !== null} onClose={() => setAct(null)} danger={act?.kind !== "amend"} reason={{ label: "Reason", required: true }}
        title={act?.kind === "amend" ? "Amend this tenancy" : act?.kind === "cancel" ? "Cancel this tenancy?" : "End this tenancy early?"}
        confirmLabel={act?.kind === "amend" ? "Save changes" : act?.kind === "cancel" ? "Cancel tenancy" : "End tenancy"}
        onConfirm={async ({ reason }) => {
          try {
            if (act!.kind === "amend") {
              const r = toPaise(rent), d = toPaise(deposit);
              if (r === null || d === null) throw new Error("Enter the rent and deposit as amounts in rupees.");
              await send("POST", `/admin/allocations/${act!.a.id}/amend`, { rent_minor: r, deposit_minor: d, inclusions: incl, ends_on: exclusiveEnd(endDay), reason });
            } else if (act!.kind === "cancel") {
              await send("POST", `/admin/allocations/${act!.a.id}/cancel`, { reason });
            } else {
              const res = await send<unknown, { appointments_to_review?: number }>("POST", `/admin/allocations/${act!.a.id}/terminate`, { effective_end: exclusiveEnd(endDay), reason });
              setReview(res.meta?.appointments_to_review ?? 0);
            }
          } catch (e) { throw new Error(errorText(e)); }
          setAct(null); list.reload();
        }}>
        {act?.kind === "amend" && (
          <div className="mt-3 space-y-3">
            <Field label="Monthly rent (₹)" value={rent} onChange={(e) => setRent(e.target.value)} />
            <Field label="Security deposit (₹)" value={deposit} onChange={(e) => setDeposit(e.target.value)} />
            <Field label="Last day (included)" type="date" value={endDay} onChange={(e) => setEndDay(e.target.value)} />
            <Labelled label="What the rent includes"><textarea value={incl} onChange={(e) => setIncl(e.target.value)} rows={2} className={textareaClass} /></Labelled>
          </div>
        )}
        {act?.kind === "terminate" && <div className="mt-3"><Field label="Last day of the tenancy (included)" type="date" value={endDay} onChange={(e) => setEndDay(e.target.value)} hint="Consultation appointments in this clinic after that day will be flagged for review." /></div>}
        {act?.kind === "cancel" && <p className="mt-2 text-sm text-slate-600">Only a tenancy that has not started can be cancelled.</p>}
      </ConfirmDialog>
    </div>
  );
}
