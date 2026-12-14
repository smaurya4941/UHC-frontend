"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Checkbox, Field } from "@/components/ui/Field";
import { ApiError } from "@/lib/api";
import { addDays, ymd } from "@/features/appointments/format";
import { ConfirmDialog, ErrorBlock, LoadingBlock, PageHeading, Pill, SectionCard } from "@/features/appointments/ui";
import { dateOnly, errorText, exclusiveEnd, fieldErrors, fromPaise, isStale, lastDay, period, rupees, send, toPaise, upload, useQuery } from "./api";
import type { AdminClinic, Block, Conflict, Facility, Floor, Building } from "./types";
import { ConflictNotice, DataTable, ErrorPanel, inputClass, Labelled, SecondaryButton, StatusPill, SubmitButton, textareaClass, useRun } from "./ui";

export function ClinicEditor({ id }: { id: string }) {
  const q = useQuery<{ data: AdminClinic }>(`/admin/clinics/${id}`);
  if (q.error) return <ErrorBlock message={errorText(q.error, "The clinic could not be loaded.")} onRetry={q.reload} />;
  if (!q.data) return <LoadingBlock label="Loading clinic…" />;
  const c = q.data.data;
  return (
    <div className="space-y-6">
      <Link href="/admin/clinics" className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-blue hover:underline">← All clinics</Link>
      <PageHeading
        title={c.title}
        subtitle={<span className="inline-flex flex-wrap items-center gap-2">{c.building.name} · {c.floor.label} · Room {c.room_number} <StatusPill status={c.operational_status} /> {c.availability && <StatusPill status={c.availability.status} />} {c.published ? <Pill tone="green">Published</Pill> : <Pill tone="slate">Not published</Pill>}</span>}
        action={c.published ? <Link href={`/clinics/${c.slug}`} className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-4 text-sm font-semibold text-brand-navy hover:border-brand-blue">View public page</Link> : undefined}
      />
      <DetailsSection key={`d${c.version}`} c={c} reload={q.reload} />
      <PublicationSection c={c} reload={q.reload} />
      <StatusSection c={c} reload={q.reload} />
      <PricingSection key={`p${c.version}`} c={c} reload={q.reload} />
      <FacilitiesSection key={`f${c.version}`} c={c} reload={q.reload} />
      <PhotosSection c={c} reload={q.reload} />
      <BlocksSection c={c} reload={q.reload} />
      <AvailabilityCheck c={c} />
    </div>
  );
}

type SectionProps = { c: AdminClinic; reload: () => void };

function StaleNotice({ error, reload }: { error: unknown; reload: () => void }) {
  if (!isStale(error)) return null;
  return (
    <Alert tone="warning" title="Someone else changed this clinic">
      Your changes were not saved. <button type="button" onClick={reload} className="font-semibold underline">Reload the latest version</button> and try again.
    </Alert>
  );
}

function DetailsSection({ c, reload }: SectionProps) {
  const floors = useQuery<{ data: Floor[] }>("/admin/floors");
  const buildings = useQuery<{ data: Building[] }>("/admin/buildings");
  const rooms = useQuery<{ data: { id: string; name: string }[] }>("/admin/reference/rooms");
  const { busy, error, run } = useRun();
  const [saved, setSaved] = useState(false);
  const fe = fieldErrors(error);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const t = (k: string) => String(d.get(k) ?? "").trim();
    void run(async () => {
      await send("PATCH", `/admin/clinics/${c.id}`, {
        version: c.version, title: t("title"), room_number: t("room_number"), floor_id: Number(t("floor_id")), area_sqft: t("area_sqft"),
        furnishing: t("furnishing") || null, description: t("description") || null, available_from: t("available_from") || null,
        internal_notes: t("internal_notes") || null, consultation_room_id: t("consultation_room_id") ? Number(t("consultation_room_id")) : null,
      });
      setSaved(true);
      reload();
    });
  }

  return (
    <SectionCard title="Details">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" name="title" defaultValue={c.title} required error={fe.title?.[0]} className="sm:col-span-2" />
          <Labelled label="Floor" error={fe.floor_id?.[0]} hint="Moving a clinic is blocked while it has tenancies, holds or consultations.">
            <select name="floor_id" defaultValue={c.floor.id} className={inputClass}>
              {floors.data?.data.map((f) => <option key={f.id} value={f.id}>{buildings.data?.data.find((b) => b.id === f.building_id)?.name} · {f.label}</option>)}
            </select>
          </Labelled>
          <Field label="Room number" name="room_number" defaultValue={c.room_number} required error={fe.room_number?.[0]} />
          <Field label="Area (sq ft)" name="area_sqft" defaultValue={Number(c.area_sqft)} inputMode="decimal" required error={fe.area_sqft?.[0]} />
          <Field label="Furnishing" name="furnishing" defaultValue={c.furnishing ?? ""} error={fe.furnishing?.[0]} />
          <Field label="Available from (public hint)" name="available_from" type="date" defaultValue={c.available_from ?? ""} error={fe.available_from?.[0]} />
          <Labelled label="Linked consultation room" error={fe.consultation_room_id?.[0]} hint="Set this if doctors also consult in this room. Rentals and appointments then share one availability check.">
            <select name="consultation_room_id" defaultValue={c.consultation_room_id ?? ""} className={inputClass}>
              <option value="">Not used for consultations</option>
              {rooms.data?.data.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </Labelled>
          <Labelled label="Description (public)" className="sm:col-span-2" error={fe.description?.[0]}><textarea name="description" rows={4} defaultValue={c.description ?? ""} className={textareaClass} /></Labelled>
          <Labelled label="Internal notes (staff only, never public)" className="sm:col-span-2" error={fe.internal_notes?.[0]}><textarea name="internal_notes" rows={3} defaultValue={c.internal_notes ?? ""} className={textareaClass} /></Labelled>
        </div>
        <StaleNotice error={error} reload={reload} />
        {!isStale(error) && <ErrorPanel error={error} />}
        <div className="flex items-center gap-3"><SubmitButton busy={busy}>Save details</SubmitButton>{saved && !busy && !error && <span role="status" className="text-sm font-semibold text-emerald-800">Saved</span>}</div>
      </form>
    </SectionCard>
  );
}

function PublicationSection({ c, reload }: SectionProps) {
  const [open, setOpen] = useState(false);
  const { busy, error, run } = useRun();
  const incomplete = error instanceof ApiError && error.code === "CLINIC_INCOMPLETE" ? Object.values(error.errors).flat() : [];
  return (
    <SectionCard title="Publication">
      <p className="text-sm text-slate-600">{c.published ? "This clinic is on the public website (while it is active)." : "Not on the public website. Publishing needs a title, description, area, floor and at least one photo, and the clinic must be active."}</p>
      {incomplete.length > 0 && <div role="alert" className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900"><p className="font-semibold">Not ready to publish:</p><ul className="list-disc pl-5">{incomplete.map((m) => <li key={m}>{m}</li>)}</ul></div>}
      {incomplete.length === 0 && <div className="mt-3"><ErrorPanel error={error} /></div>}
      <div className="mt-4">
        {c.published
          ? <SecondaryButton onClick={() => setOpen(true)}>Unpublish…</SecondaryButton>
          : <SubmitButtonLike busy={busy} onClick={() => void run(async () => { await send("POST", `/admin/clinics/${c.id}/publish`); reload(); })}>Publish clinic</SubmitButtonLike>}
      </div>
      <ConfirmDialog open={open} onClose={() => setOpen(false)} title="Unpublish this clinic?" confirmLabel="Unpublish" reason={{ label: "Reason", required: true }}
        onConfirm={async ({ reason }) => { await send("POST", `/admin/clinics/${c.id}/unpublish`, { reason }).catch((e) => { throw new Error(errorText(e)); }); setOpen(false); reload(); }}>
        <p>The clinic disappears from the public website straight away. Existing tenancies are not affected.</p>
      </ConfirmDialog>
    </SectionCard>
  );
}

function SubmitButtonLike({ busy, onClick, children }: { busy: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" onClick={onClick} disabled={busy} aria-busy={busy} className="min-h-11 rounded-md bg-brand-blue px-5 text-sm font-semibold text-white hover:bg-brand-blue-dark disabled:opacity-60">{children}</button>;
}

function StatusSection({ c, reload }: SectionProps) {
  const [target, setTarget] = useState<string>("");
  const [reason, setReason] = useState("");
  const [emergency, setEmergency] = useState(false);
  const [flagged, setFlagged] = useState<Conflict[]>([]);
  const { busy, error, run } = useRun();
  const blocked = error instanceof ApiError && error.code === "CLINIC_HAS_COMMITMENTS";
  const options = (["active", "maintenance", "inactive"] as const).filter((s) => s !== c.operational_status);

  return (
    <SectionCard title="Operational status">
      <p className="text-sm text-slate-600">Maintenance and inactive stop new rentals and consultations in this room. A tenancy, hold or consultation is never cancelled by a status change.</p>
      <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); setFlagged([]); void run(async () => {
        const res = await send<AdminClinic, { conflicts: Conflict[] }>("POST", `/admin/clinics/${c.id}/status`, { target, reason, emergency: target === "maintenance" && emergency });
        setFlagged(res.meta?.conflicts ?? []); setReason(""); setEmergency(false); setTarget(""); reload();
      }); }}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Labelled label="Change to"><select value={target} onChange={(e) => setTarget(e.target.value)} required className={inputClass}><option value="" disabled>Choose a status</option>{options.map((s) => <option key={s} value={s}>{s === "maintenance" ? "Under maintenance" : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}</select></Labelled>
          <Field label="Reason" value={reason} onChange={(e) => setReason(e.target.value)} required />
        </div>
        {target === "maintenance" && (
          <Checkbox checked={emergency} onChange={(e) => setEmergency(e.target.checked)} label="Emergency maintenance: go ahead even though the clinic has commitments. They stay in place and are listed for you to resolve one by one." />
        )}
        <ErrorPanel error={error} />
        {blocked && target === "maintenance" && !emergency && <p className="text-sm text-slate-700">Tick the emergency box above to proceed, or resolve the commitments first.</p>}
        <SubmitButton busy={busy}>Change status</SubmitButton>
      </form>
      <div className="mt-3"><ConflictNotice title="Emergency maintenance recorded. These commitments are affected and need your attention:" conflicts={flagged} /></div>
    </SectionCard>
  );
}

function PricingSection({ c, reload }: SectionProps) {
  const [show, setShow] = useState(c.show_price);
  const { busy, error, run } = useRun();
  const fe = fieldErrors(error);
  return (
    <SectionCard title="Catalogue price">
      <p className="text-sm text-slate-600">Shown to the public only when you tick the box; otherwise the website says &ldquo;Price on enquiry&rdquo;. The deposit is never public. Changing this never changes the agreed terms of an existing tenancy.</p>
      <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); const d = new FormData(e.currentTarget);
        const rentText = String(d.get("rent") ?? "").trim(), depText = String(d.get("deposit") ?? "").trim();
        void run(async () => {
          const rent = rentText ? toPaise(rentText) : null, dep = depText ? toPaise(depText) : null;
          if ((rentText && rent === null) || (depText && dep === null)) throw new ApiError(422, "Enter amounts in rupees, for example 25000.", {}, "VALIDATION_FAILED");
          await send("PUT", `/admin/clinics/${c.id}/pricing`, { rent_minor: rent, deposit_minor: dep, show_price: show, reason: String(d.get("reason")) });
          reload();
        }); }}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Monthly rent (₹)" name="rent" defaultValue={fromPaise(c.rent_minor)} inputMode="decimal" error={fe.rent_minor?.[0]} hint={c.rent_minor !== null ? `Currently ${rupees(c.rent_minor)}` : undefined} />
          <Field label="Security deposit (₹, staff only)" name="deposit" defaultValue={fromPaise(c.deposit_minor)} inputMode="decimal" error={fe.deposit_minor?.[0]} />
        </div>
        <Checkbox checked={show} onChange={(e) => setShow(e.target.checked)} label="Show the monthly rent on the public website" />
        <Field label="Reason for this change" name="reason" required error={fe.reason?.[0]} />
        <ErrorPanel error={fe.rent_minor || fe.reason ? null : error} />
        <SubmitButton busy={busy}>Save pricing</SubmitButton>
      </form>
    </SectionCard>
  );
}

function FacilitiesSection({ c, reload }: SectionProps) {
  const facilities = useQuery<{ data: Facility[] }>("/admin/facilities");
  const specs = useQuery<{ data: { id: string; name: string }[] }>("/specializations");
  const [fIds, setFIds] = useState<string[]>(c.facility_ids);
  const [sIds, setSIds] = useState<string[]>(c.specialization_ids);
  const f = useRun();
  const s = useRun();
  const toggle = (list: string[], set: (v: string[]) => void, id: string) => set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  return (
    <SectionCard title="Facilities and specialities">
      <form onSubmit={(e) => { e.preventDefault(); void f.run(async () => { await send("PUT", `/admin/clinics/${c.id}/facilities`, { facility_ids: fIds.map(Number) }); reload(); }); }}>
        <fieldset><legend className="font-semibold text-brand-navy">Facilities</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {facilities.data?.data.filter((x) => x.active || fIds.includes(x.id)).map((x) => <Checkbox key={x.id} checked={fIds.includes(x.id)} onChange={() => toggle(fIds, setFIds, x.id)} label={x.name + (x.active ? "" : " (inactive)")} />)}
          </div>
        </fieldset>
        <div className="mt-3 space-y-3"><ErrorPanel error={f.error} /><SubmitButton busy={f.busy}>Save facilities</SubmitButton></div>
      </form>
      <form className="mt-6 border-t border-slate-100 pt-5" onSubmit={(e) => { e.preventDefault(); void s.run(async () => { await send("PUT", `/admin/clinics/${c.id}/specialties`, { specialization_ids: sIds.map(Number) }); reload(); }); }}>
        <fieldset><legend className="font-semibold text-brand-navy">Specialities this room suits</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {specs.data?.data.map((x) => <Checkbox key={x.id} checked={sIds.includes(x.id)} onChange={() => toggle(sIds, setSIds, x.id)} label={x.name} />)}
          </div>
        </fieldset>
        <div className="mt-3 space-y-3"><ErrorPanel error={s.error} /><SubmitButton busy={s.busy}>Save specialities</SubmitButton></div>
      </form>
    </SectionCard>
  );
}

const MAX_BYTES = 5 * 1024 * 1024;

function PhotosSection({ c, reload }: SectionProps) {
  const file = useRef<HTMLInputElement>(null);
  const { busy, error, setError, run } = useRun();
  const [removing, setRemoving] = useState<string | null>(null);
  const [alt, setAlt] = useState("");
  const images = [...c.images].sort((a, b) => a.sort_order - b.sort_order);

  function add(e: FormEvent) {
    e.preventDefault();
    const f = file.current?.files?.[0];
    if (!f) return setError(new ApiError(422, "Choose a photo first.", {}, "VALIDATION_FAILED"));
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return setError(new ApiError(422, "Only JPEG, PNG or WebP photos are accepted.", {}, "INVALID_FILE"));
    if (f.size > MAX_BYTES) return setError(new ApiError(422, "That photo is larger than 5 MB.", {}, "INVALID_FILE"));
    void run(async () => {
      const form = new FormData();
      form.append("image", f);
      form.append("alt_text", alt);
      await upload(`/admin/clinics/${c.id}/images`, form);
      setAlt("");
      if (file.current) file.current.value = "";
      reload();
    });
  }

  async function move(i: number, dir: -1 | 1) {
    const a = images[i], b = images[i + dir];
    if (!a || !b) return;
    await run(async () => {
      // Two photos swap places. Equal sort orders are separated first so the swap always changes the order.
      const [sa, sb] = a.sort_order === b.sort_order ? [i, i + dir] : [a.sort_order, b.sort_order];
      await send("PATCH", `/admin/clinic-images/${a.id}`, { sort_order: sb });
      await send("PATCH", `/admin/clinic-images/${b.id}`, { sort_order: sa });
      reload();
    });
  }

  return (
    <SectionCard title="Photos">
      <p className="text-sm text-slate-600">JPEG, PNG or WebP, up to 5 MB each, at most 10 photos. The first photo is the cover. Describe each photo for people who cannot see it.</p>
      {images.length > 0 && (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((im, i) => (
            <li key={im.id} className="overflow-hidden rounded-lg ring-1 ring-slate-200">
              <div className="relative aspect-[4/3]"><Image src={im.url} alt={im.alt} fill unoptimized sizes="320px" className="object-cover" /></div>
              <div className="space-y-2 p-3">
                <AltForm id={im.id} alt={im.alt} onSaved={reload} />
                <div className="flex gap-2">
                  <SecondaryButton disabled={busy || i === 0} onClick={() => void move(i, -1)}>Move up</SecondaryButton>
                  <SecondaryButton disabled={busy || i === images.length - 1} onClick={() => void move(i, 1)}>Move down</SecondaryButton>
                  <SecondaryButton onClick={() => setRemoving(im.id)}>Remove</SecondaryButton>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={add} className="mt-5 space-y-3 border-t border-slate-100 pt-4">
        <Labelled label="Photo"><input ref={file} type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm" /></Labelled>
        <Field label="What the photo shows" value={alt} onChange={(e) => setAlt(e.target.value)} required minLength={3} maxLength={180} />
        <ErrorPanel error={error} />
        <SubmitButton busy={busy}>Upload photo</SubmitButton>
      </form>
      <ConfirmDialog open={removing !== null} onClose={() => setRemoving(null)} title="Remove this photo?" confirmLabel="Remove photo" danger
        onConfirm={async () => { await send("DELETE", `/admin/clinic-images/${removing}`).catch((e) => { throw new Error(errorText(e)); }); setRemoving(null); reload(); }}>
        <p>A published clinic must keep at least one photo; unpublish it first to remove the last one.</p>
      </ConfirmDialog>
    </SectionCard>
  );
}

function AltForm({ id, alt, onSaved }: { id: string; alt: string; onSaved: () => void }) {
  const [text, setText] = useState(alt);
  const { busy, error, run } = useRun();
  return (
    <form onSubmit={(e) => { e.preventDefault(); void run(async () => { await send("PATCH", `/admin/clinic-images/${id}`, { alt_text: text }); onSaved(); }); }} className="space-y-1">
      <Field label="Description" value={text} onChange={(e) => setText(e.target.value)} minLength={3} maxLength={180} />
      <ErrorPanel error={error} />
      {text !== alt && <SubmitButton busy={busy}>Save description</SubmitButton>}
    </form>
  );
}

function BlocksSection({ c, reload }: SectionProps) {
  const list = useQuery<{ data: Block[] }>(`/admin/clinics/${c.id}/blocks`);
  const [releasing, setReleasing] = useState<string | null>(null);
  const [emergency, setEmergency] = useState(false);
  const [flagged, setFlagged] = useState<Conflict[]>([]);
  const { busy, error, run } = useRun();
  const fe = fieldErrors(error);
  const tomorrow = addDays(ymd(new Date()), 1);

  return (
    <SectionCard title="Maintenance periods">
      <p className="text-sm text-slate-600">A period when the clinic cannot be rented or used for consultations, for example AC servicing. This is separate from the clinic&apos;s current status. Pick the first and the last day of the work.</p>
      {list.error ? <ErrorBlock message={errorText(list.error)} onRetry={list.reload} /> : !list.data ? <LoadingBlock /> : list.data.data.length === 0 ? <p className="mt-3 text-sm text-slate-600">No maintenance periods.</p> : (
        <div className="mt-3"><DataTable caption="Maintenance periods" head={["Period", "Reason", "State", ""]}>
          {list.data.data.map((b) => (
            <tr key={b.id}>
              <td className="px-4 py-3">{period(b.starts_on, b.ends_on)}</td>
              <td className="px-4 py-3">{b.reason}{b.emergency && <> <Pill tone="red">Emergency</Pill></>}</td>
              <td className="px-4 py-3">{b.released_at ? <Pill tone="slate">Released</Pill> : <Pill tone="amber">In force</Pill>}</td>
              <td className="px-4 py-3 text-right">{!b.released_at && <SecondaryButton onClick={() => setReleasing(b.id)}>Release…</SecondaryButton>}</td>
            </tr>
          ))}
        </DataTable></div>
      )}
      <form className="mt-5 space-y-3 border-t border-slate-100 pt-4" onSubmit={(e) => { e.preventDefault(); const d = new FormData(e.currentTarget); const form = e.currentTarget; setFlagged([]);
        void run(async () => {
          const res = await send<Block, { conflicts: Conflict[] }>("POST", `/admin/clinics/${c.id}/blocks`, { starts_on: String(d.get("starts_on")), ends_on: exclusiveEnd(String(d.get("last_day"))), reason: String(d.get("reason")), emergency });
          setFlagged(res.meta?.conflicts ?? []); setEmergency(false); form.reset(); list.reload(); reload();
        }); }}>
        <h3 className="font-semibold text-brand-navy">Add a maintenance period</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="First day" name="starts_on" type="date" min={tomorrow} required error={fe.starts_on?.[0]} />
          <Field label="Last day" name="last_day" type="date" required error={fe.ends_on?.[0]} />
          <Field label="Reason" name="reason" required error={fe.reason?.[0]} />
        </div>
        <Checkbox checked={emergency} onChange={(e) => setEmergency(e.target.checked)} label="Emergency: record it even if it overlaps tenancies, holds or consultations. Nothing is cancelled; they are listed for you to resolve." />
        <ErrorPanel error={error} />
        <SubmitButton busy={busy}>Add period</SubmitButton>
      </form>
      <div className="mt-3"><ConflictNotice title="Recorded as an emergency. These are affected:" conflicts={flagged} /></div>
      <ConfirmDialog open={releasing !== null} onClose={() => setReleasing(null)} title="Release this maintenance period?" confirmLabel="Release" reason={{ label: "Reason", required: true }}
        onConfirm={async ({ reason }) => { await send("POST", `/admin/clinic-blocks/${releasing}/release`, { reason }).catch((e) => { throw new Error(errorText(e)); }); setReleasing(null); list.reload(); reload(); }}>
        <p>The clinic can be rented and booked again for this period.</p>
      </ConfirmDialog>
    </SectionCard>
  );
}

/** Advisory check only. The save actions re-check under a lock. */
function AvailabilityCheck({ c }: { c: AdminClinic }) {
  const [range, setRange] = useState<{ from: string; to: string } | null>(null);
  const [from, setFrom] = useState("");
  const [last, setLast] = useState("");
  const q = useQuery<{ data: { from: string; to: string; conflicts: Conflict[] } }>(range ? `/admin/clinics/${c.id}/availability?from=${range.from}&to=${range.to}` : null);
  return (
    <SectionCard title="Check availability for a period">
      <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); if (from && last >= from) setRange({ from, to: exclusiveEnd(last) }); }}>
        <Field label="Rental starts" type="date" value={from} onChange={(e) => setFrom(e.target.value)} required />
        <Field label="Last day of rental" type="date" value={last} min={from} onChange={(e) => setLast(e.target.value)} required />
        <SubmitButton busy={q.loading}>Check</SubmitButton>
      </form>
      <div className="mt-3" aria-live="polite">
        {q.error ? <ErrorPanel error={q.error} /> : q.data && (q.data.data.conflicts.length === 0
          ? <p className="text-sm font-semibold text-emerald-800">Free from {dateOnly(q.data.data.from)} to {dateOnly(lastDay(q.data.data.to))} right now.</p>
          : <ConflictNotice title={`Not free between ${dateOnly(q.data.data.from)} and ${dateOnly(lastDay(q.data.data.to))}:`} conflicts={q.data.data.conflicts} />)}
      </div>
    </SectionCard>
  );
}
