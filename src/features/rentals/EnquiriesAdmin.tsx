"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Field } from "@/components/ui/Field";
import { useAuth } from "@/lib/auth";
import { ConfirmDialog, EmptyState, ErrorBlock, LoadingBlock, PageHeading, SectionCard } from "@/features/appointments/ui";
import { dateOnly, dateTime, errorText, isoToIstLocal, istToIso, period, rupees, send, useQuery } from "./api";
import type { Enquiry, EnquiryStatus, Page, Visit } from "./types";
import { DataTable, ENQUIRY_STATUSES, ErrorPanel, inputClass, Labelled, Pager, SecondaryButton, StatusPill, SubmitButton, textareaClass, useRun, statusLabel } from "./ui";

const NEXT: Record<EnquiryStatus, EnquiryStatus[]> = {
  new: ["contacted", "rejected", "withdrawn"],
  contacted: ["under_discussion", "rejected", "withdrawn"],
  visit_scheduled: ["under_discussion", "rejected", "withdrawn"],
  under_discussion: ["accepted", "rejected", "withdrawn"],
  accepted: ["rejected", "withdrawn"],
  rejected: [],
  withdrawn: [],
};

export function EnquiriesList() {
  // The admin overview links here with ?status=new or ?follow_up=due.
  const sp = useSearchParams();
  const [status, setStatus] = useState(() => (ENQUIRY_STATUSES as string[]).includes(sp.get("status") ?? "") ? sp.get("status")! : "");
  const [q, setQ] = useState("");
  const [due, setDue] = useState(() => sp.get("follow_up") === "due");
  const [page, setPage] = useState(1);
  const p = new URLSearchParams({ page: String(page), per_page: "20" });
  if (status) p.set("status", status);
  if (q.trim()) p.set("q", q.trim());
  if (due) p.set("follow_up", "due");
  const list = useQuery<Page<Enquiry>>(`/admin/enquiries?${p}`, { pollMs: 60_000 });
  return (
    <div className="space-y-6">
      <PageHeading title="Rental enquiries" subtitle="Leads from the public website. An enquiry never reserves a clinic." />
      <div className="flex flex-wrap items-end gap-3">
        <Labelled label="Search" className="min-w-52 flex-1"><input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Name, phone, email or reference" className={inputClass} /></Labelled>
        <Labelled label="Status"><select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={inputClass}><option value="">All</option>{ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}</select></Labelled>
        <label className="flex min-h-11 items-center gap-2 text-sm font-semibold text-brand-navy"><input type="checkbox" checked={due} onChange={(e) => { setDue(e.target.checked); setPage(1); }} className="h-5 w-5 accent-[#075da5]" />Follow-up due</label>
      </div>
      {list.error ? <ErrorBlock message={errorText(list.error)} onRetry={list.reload} /> : !list.data ? <LoadingBlock label="Loading enquiries…" /> : list.data.data.length === 0 ? (
        <EmptyState image="/clinics/waiting-lounge.webp" alt="The clinic waiting lounge" title="No enquiries match" />
      ) : (
        <>
          <DataTable caption="Rental enquiries" head={["Applicant", "Clinic", "Status", "Follow-up", "Received"]}>
            {list.data.data.map((e) => (
              <tr key={e.id}>
                <td className="px-4 py-3"><Link href={`/admin/enquiries/${e.id}`} className="font-semibold text-brand-blue hover:underline">{e.name}</Link><div className="text-xs text-slate-500">{e.reference} · {e.specialty}</div></td>
                <td className="px-4 py-3">{e.clinic ? `${e.clinic.title}` : <span className="text-slate-500">No preference</span>}</td>
                <td className="px-4 py-3"><StatusPill status={e.status} /></td>
                <td className="px-4 py-3">{e.next_follow_up_at ? dateTime(e.next_follow_up_at) : "–"}{e.assigned_to && <div className="text-xs text-slate-500">{e.assigned_to.name}</div>}</td>
                <td className="px-4 py-3">{dateTime(e.created_at)}</td>
              </tr>
            ))}
          </DataTable>
          <Pager meta={list.data.meta} onPage={setPage} />
        </>
      )}
    </div>
  );
}

export function EnquiryDetail({ id }: { id: string }) {
  const q = useQuery<{ data: Enquiry }>(`/admin/enquiries/${id}`);
  if (q.error) return <ErrorBlock message={errorText(q.error, "The enquiry could not be loaded.")} onRetry={q.reload} />;
  if (!q.data) return <LoadingBlock label="Loading enquiry…" />;
  const e = q.data.data;
  const reload = q.reload;
  const closed = e.status === "rejected" || e.status === "withdrawn";
  const liveAllocation = e.allocations?.some((a) => ["scheduled", "active"].includes(a.status));

  return (
    <div className="space-y-6">
      <Link href="/admin/enquiries" className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-blue hover:underline">← All enquiries</Link>
      <PageHeading title={e.name} subtitle={<span className="inline-flex flex-wrap items-center gap-2"><span className="font-mono">{e.reference}</span> <StatusPill status={e.status} />{e.allocated && <StatusPill status="active" />}{e.allocated && <span className="text-sm">Has a tenancy</span>}</span>} />

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="Applicant">
          <dl className="grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
            <dt className="text-slate-500">Mobile</dt><dd><a href={`tel:${e.phone}`} className="font-semibold text-brand-blue">{e.phone}</a></dd>
            <dt className="text-slate-500">Email</dt><dd>{e.email ? <a href={`mailto:${e.email}`} className="font-semibold text-brand-blue">{e.email}</a> : "–"}</dd>
            <dt className="text-slate-500">Specialization</dt><dd>{e.specialty}</dd>
            <dt className="text-slate-500">Clinic</dt><dd>{e.clinic ? <Link href={`/admin/clinics/${e.clinic.id}`} className="font-semibold text-brand-blue">{e.clinic.title}</Link> : "No preference"}</dd>
            <dt className="text-slate-500">Budget</dt><dd>{e.budget_minor !== null ? `${rupees(e.budget_minor)} / month` : "–"}</dd>
            <dt className="text-slate-500">Move-in</dt><dd>{dateOnly(e.move_in)}</dd>
            <dt className="text-slate-500">Visit wish</dt><dd>{dateTime(e.preferred_visit)}</dd>
            <dt className="text-slate-500">Consent</dt><dd>{dateTime(e.consent_at)} (version {e.consent_version})</dd>
            <dt className="text-slate-500">Requirements</dt><dd className="whitespace-pre-line">{e.requirements ?? "–"}</dd>
          </dl>
        </SectionCard>
        <TransitionCard e={e} reload={reload} />
      </div>

      {!closed && (
        <SectionCard title="Next steps">
          <div className="flex flex-wrap gap-3">
            <Link href={`/admin/reservations?new=1&enquiry=${e.id}&clinic=${e.clinic?.id ?? ""}`} className="inline-flex min-h-11 items-center rounded-md border border-slate-300 px-4 text-sm font-semibold text-brand-navy hover:border-brand-blue">Hold a clinic for this applicant</Link>
            {e.status === "accepted" && !liveAllocation && <Link href={`/admin/allocations?new=1&enquiry=${e.id}&clinic=${e.clinic?.id ?? ""}`} className="inline-flex min-h-11 items-center rounded-md bg-brand-blue px-4 text-sm font-semibold text-white hover:bg-brand-blue-dark">Allocate a clinic</Link>}
          </div>
          <p className="mt-2 text-sm text-slate-600">A hold lasts a short time and keeps the dates for this applicant. Allocation needs an accepted enquiry, a verified tenant and the offline agreement.</p>
        </SectionCard>
      )}

      <FollowUp e={e} reload={reload} />
      <Visits e={e} reload={reload} closed={closed} />
      <Notes e={e} reload={reload} />

      {(e.reservations?.length ?? 0) + (e.allocations?.length ?? 0) > 0 && (
        <SectionCard title="Linked reservations and tenancies">
          <ul className="space-y-2 text-sm">
            {e.reservations?.map((r) => <li key={`r${r.id}`} className="flex flex-wrap items-center gap-2"><StatusPill status={r.status} /> Hold {period(r.starts_on, r.ends_on)} <Link href={`/admin/reservations`} className="font-semibold text-brand-blue">View holds</Link></li>)}
            {e.allocations?.map((a) => <li key={`a${a.id}`} className="flex flex-wrap items-center gap-2"><StatusPill status={a.status} /> Tenancy {period(a.starts_on, a.effective_end ?? a.ends_on)} · {rupees(a.rent_minor)} / month <Link href="/admin/allocations" className="font-semibold text-brand-blue">View tenancies</Link></li>)}
          </ul>
        </SectionCard>
      )}
    </div>
  );
}

function TransitionCard({ e, reload }: { e: Enquiry; reload: () => void }) {
  const [target, setTarget] = useState<EnquiryStatus | null>(null);
  const targets = NEXT[e.status];
  const needsReason = target === "rejected" || target === "withdrawn";
  return (
    <SectionCard title="Status">
      <p className="text-sm text-slate-600">Move the enquiry along as you work it. &ldquo;Visit scheduled&rdquo; is set by arranging a visit below. Accepting does not reserve or allocate a clinic.</p>
      {targets.length === 0 ? <p className="mt-3 text-sm font-semibold text-slate-700">This enquiry is closed. A returning applicant sends a new enquiry.</p> : (
        <div className="mt-4 flex flex-wrap gap-2">
          {targets.map((t) => <SecondaryButton key={t} onClick={() => setTarget(t)}>{t === "contacted" ? "Mark as contacted" : t === "under_discussion" ? "Start discussion" : t === "accepted" ? "Accept" : t === "rejected" ? "Reject…" : "Mark withdrawn…"}</SecondaryButton>)}
        </div>
      )}
      <ConfirmDialog open={target !== null} onClose={() => setTarget(null)} title={target ? `Change status to “${statusLabel(target)}”?` : ""} confirmLabel="Confirm" danger={needsReason}
        reason={{ label: "Reason", required: needsReason }}
        onConfirm={async ({ reason }) => { await send("POST", `/admin/enquiries/${e.id}/transition`, { target, reason: reason || null }).catch((err) => { throw new Error(errorText(err)); }); setTarget(null); reload(); }}>
        {needsReason && <p>A reason is required. Release any hold and end any tenancy first.</p>}
      </ConfirmDialog>
    </SectionCard>
  );
}

function FollowUp({ e, reload }: { e: Enquiry; reload: () => void }) {
  const { user } = useAuth();
  const { busy, error, run } = useRun();
  const [at, setAt] = useState(isoToIstLocal(e.next_follow_up_at));
  return (
    <SectionCard title="Follow-up">
      <form className="flex flex-wrap items-end gap-3" onSubmit={(ev) => { ev.preventDefault(); void run(async () => { await send("PATCH", `/admin/enquiries/${e.id}/follow-up`, { next_follow_up_at: at ? istToIso(at) : null }); reload(); }); }}>
        <Field label="Next follow-up (IST)" type="datetime-local" value={at} onChange={(ev) => setAt(ev.target.value)} />
        <SubmitButton busy={busy}>Save follow-up</SubmitButton>
      </form>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        <span>Assigned to: <strong>{e.assigned_to?.name ?? "nobody"}</strong></span>
        {user && e.assigned_to?.id !== user.id && <SecondaryButton disabled={busy} onClick={() => void run(async () => { await send("PATCH", `/admin/enquiries/${e.id}/follow-up`, { assigned_to: Number(user.id) }); reload(); })}>Assign to me</SecondaryButton>}
        {e.assigned_to && <SecondaryButton disabled={busy} onClick={() => void run(async () => { await send("PATCH", `/admin/enquiries/${e.id}/follow-up`, { assigned_to: null }); reload(); })}>Unassign</SecondaryButton>}
      </div>
      <div className="mt-3"><ErrorPanel error={error} /></div>
    </SectionCard>
  );
}

function Notes({ e, reload }: { e: Enquiry; reload: () => void }) {
  const [text, setText] = useState("");
  const { busy, error, run } = useRun();
  return (
    <SectionCard title="Notes and contact log">
      <p className="text-sm text-slate-600">Notes cannot be edited or deleted. To correct one, add a new note.</p>
      <ol className="mt-3 space-y-3">
        {e.notes?.length === 0 && <li className="text-sm text-slate-500">No notes yet.</li>}
        {e.notes?.map((n) => <li key={n.id} className="rounded-md bg-surface p-3 text-sm"><p className="whitespace-pre-line text-slate-800">{n.note}</p><p className="mt-1 text-xs text-slate-500">{n.author ?? "Staff"} · {dateTime(n.created_at)}</p></li>)}
      </ol>
      <form className="mt-4 space-y-3" onSubmit={(ev) => { ev.preventDefault(); void run(async () => { await send("POST", `/admin/enquiries/${e.id}/notes`, { note: text }); setText(""); reload(); }); }}>
        <Labelled label="Add a note"><textarea value={text} onChange={(ev) => setText(ev.target.value)} rows={3} maxLength={2000} required className={textareaClass} /></Labelled>
        <ErrorPanel error={error} />
        <SubmitButton busy={busy}>Add note</SubmitButton>
      </form>
    </SectionCard>
  );
}

function Visits({ e, reload, closed }: { e: Enquiry; reload: () => void; closed: boolean }) {
  const { busy, error, run } = useRun();
  const [at, setAt] = useState("");
  const [notes, setNotes] = useState("");
  const [act, setAct] = useState<{ visit: Visit; kind: "reschedule" | "cancel" | "completed" | "no_show" } | null>(null);
  const [when, setWhen] = useState("");
  return (
    <SectionCard title="Physical visits">
      <p className="text-sm text-slate-600">A visit is a tour of the property, not a consultation, and it reserves nothing. Record that you contacted the applicant first.</p>
      <ul className="mt-3 space-y-3">
        {e.visits?.length === 0 && <li className="text-sm text-slate-500">No visits yet.</li>}
        {e.visits?.map((v) => (
          <li key={v.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-surface p-3 text-sm">
            <div><StatusPill status={v.status} /> <span className="font-semibold">{v.scheduled_at ? dateTime(v.scheduled_at) : v.requested_at ? `Asked for ${dateTime(v.requested_at)}` : "No time yet"}</span>{v.clinic && <span className="text-slate-600"> · {v.clinic.title}</span>}{v.notes && <p className="text-slate-600">{v.notes}</p>}</div>
            {(v.status === "requested" || v.status === "scheduled") && (
              <div className="flex flex-wrap gap-2">
                <SecondaryButton onClick={() => { setWhen(isoToIstLocal(v.scheduled_at ?? v.requested_at)); setAct({ visit: v, kind: "reschedule" }); }}>{v.status === "requested" ? "Schedule…" : "Reschedule…"}</SecondaryButton>
                {v.status === "scheduled" && <><SecondaryButton onClick={() => setAct({ visit: v, kind: "completed" })}>Mark completed</SecondaryButton><SecondaryButton onClick={() => setAct({ visit: v, kind: "no_show" })}>No-show</SecondaryButton></>}
                <SecondaryButton onClick={() => setAct({ visit: v, kind: "cancel" })}>Cancel…</SecondaryButton>
              </div>
            )}
          </li>
        ))}
      </ul>
      {!closed && (
        <form className="mt-4 space-y-3 border-t border-slate-100 pt-4" onSubmit={(ev) => { ev.preventDefault(); void run(async () => { await send("POST", `/admin/enquiries/${e.id}/visits`, { scheduled_at: istToIso(at), notes: notes || null }); setAt(""); setNotes(""); reload(); }); }}>
          <h3 className="font-semibold text-brand-navy">Arrange a visit</h3>
          <div className="grid gap-3 sm:grid-cols-2"><Field label="Date and time (IST)" type="datetime-local" value={at} onChange={(ev) => setAt(ev.target.value)} required /><Field label="Notes (optional)" value={notes} onChange={(ev) => setNotes(ev.target.value)} /></div>
          <ErrorPanel error={error} />
          <SubmitButton busy={busy}>Schedule visit</SubmitButton>
        </form>
      )}
      <ConfirmDialog open={act !== null} onClose={() => setAct(null)} danger={act?.kind === "cancel"}
        title={act?.kind === "reschedule" ? "Schedule this visit" : act?.kind === "cancel" ? "Cancel this visit?" : act?.kind === "completed" ? "Mark the visit as completed?" : "Record a no-show?"}
        confirmLabel={act?.kind === "reschedule" ? "Save time" : act?.kind === "cancel" ? "Cancel visit" : "Confirm"}
        reason={act?.kind === "cancel" ? { label: "Reason", required: true } : undefined}
        onConfirm={async ({ reason }) => {
          const body = act!.kind === "reschedule" ? { target: "scheduled", scheduled_at: istToIso(when) } : act!.kind === "cancel" ? { target: "cancelled", reason } : { target: act!.kind };
          await send("POST", `/admin/visits/${act!.visit.id}/transition`, body).catch((err) => { throw new Error(errorText(err)); });
          setAct(null); reload();
        }}>
        {act?.kind === "reschedule" && <Field label="Date and time (IST)" type="datetime-local" value={when} onChange={(ev) => setWhen(ev.target.value)} hint="The earlier time stays in the audit history." />}
      </ConfirmDialog>
    </SectionCard>
  );
}

