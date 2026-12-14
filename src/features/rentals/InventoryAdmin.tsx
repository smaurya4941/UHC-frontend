"use client";

import { useState, type FormEvent } from "react";
import { Field } from "@/components/ui/Field";
import { ErrorBlock, LoadingBlock, PageHeading, Pill, SectionCard } from "@/features/appointments/ui";
import { errorText, fieldErrors, send, useQuery } from "./api";
import type { Building, Facility, Floor } from "./types";
import { ErrorPanel, SecondaryButton, SubmitButton, useRun } from "./ui";

/** Buildings, floors and the reusable facility list. Nothing here is hard-deleted: buildings and facilities are deactivated. */
export function InventoryAdmin() {
  const buildings = useQuery<{ data: Building[] }>("/admin/buildings");
  const floors = useQuery<{ data: Floor[] }>("/admin/floors");
  const facilities = useQuery<{ data: Facility[] }>("/admin/facilities");
  const reloadAll = () => { buildings.reload(); floors.reload(); facilities.reload(); };
  const err = buildings.error ?? floors.error ?? facilities.error;
  if (err) return <ErrorBlock message={errorText(err)} onRetry={reloadAll} />;
  if (!buildings.data || !floors.data || !facilities.data) return <LoadingBlock label="Loading inventory…" />;

  return (
    <div className="space-y-6">
      <PageHeading title="Buildings, floors and facilities" subtitle="The property structure. Rooms belong to a floor, and a floor belongs to one building." />
      <SectionCard title="Buildings">
        <ul className="divide-y divide-slate-100">
          {buildings.data.data.map((b) => <BuildingRow key={b.id} b={b} floors={(floors.data?.data ?? []).filter((f) => f.building_id === b.id)} onChanged={reloadAll} />)}
        </ul>
        <AddBuilding onDone={reloadAll} />
      </SectionCard>
      <SectionCard title="Facilities">
        <p className="mb-3 text-sm text-slate-600">Amenities clinics can offer. An inactive facility is hidden from the public site and cannot be newly assigned.</p>
        <ul className="divide-y divide-slate-100">
          {facilities.data.data.map((f) => <FacilityRow key={f.id} f={f} onChanged={reloadAll} />)}
        </ul>
        <AddFacility onDone={reloadAll} />
      </SectionCard>
    </div>
  );
}

function BuildingRow({ b, floors, onChanged }: { b: Building; floors: Floor[]; onChanged: () => void }) {
  const { busy, error, run } = useRun();
  const [reason, setReason] = useState("");
  const [asking, setAsking] = useState(false);
  return (
    <li className="space-y-3 py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="font-bold text-brand-navy">{b.name} {b.active ? <Pill tone="green">Active</Pill> : <Pill tone="slate">Inactive</Pill>}</p><p className="text-sm text-slate-600">{b.address}</p></div>
        <SecondaryButton onClick={() => setAsking((v) => !v)}>{b.active ? "Deactivate…" : "Reactivate…"}</SecondaryButton>
      </div>
      {asking && (
        <form onSubmit={(e) => { e.preventDefault(); void run(async () => { await send("PATCH", `/admin/buildings/${b.id}`, { active: !b.active, reason }); setAsking(false); setReason(""); onChanged(); }); }} className="space-y-2 rounded-md bg-surface p-3">
          <Field label="Reason" required value={reason} onChange={(e) => setReason(e.target.value)} hint={b.active ? "A building can be deactivated only when none of its clinics has a tenancy, hold or consultation." : undefined} />
          <ErrorPanel error={error} />
          <SubmitButton busy={busy} variant={b.active ? "danger" : "primary"}>{b.active ? "Deactivate building" : "Reactivate building"}</SubmitButton>
        </form>
      )}
      <ul className="flex flex-wrap gap-2" aria-label={`Floors of ${b.name}`}>
        {floors.map((f) => <FloorChip key={f.id} f={f} onChanged={onChanged} />)}
      </ul>
      <AddFloor buildingId={b.id} onDone={onChanged} />
    </li>
  );
}

function FloorChip({ f, onChanged }: { f: Floor; onChanged: () => void }) {
  const [editing, setEditing] = useState(false);
  const { busy, error, run } = useRun();
  if (!editing) return <li><button type="button" onClick={() => setEditing(true)} className="min-h-9 rounded-full bg-surface px-3 text-sm font-semibold text-brand-navy ring-1 ring-slate-200 hover:ring-brand-blue" aria-label={`Edit ${f.label}`}>{f.label} ({f.number})</button></li>;
  return (
    <li className="w-full">
      <form onSubmit={(e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const d = new FormData(e.currentTarget); void run(async () => { await send("PATCH", `/admin/floors/${f.id}`, { label: String(d.get("label")), number: Number(d.get("number")) }); setEditing(false); onChanged(); }); }} className="flex flex-wrap items-end gap-3 rounded-md bg-surface p-3">
        <Field label="Label" name="label" defaultValue={f.label} required />
        <Field label="Floor number" name="number" type="number" defaultValue={f.number} required />
        <SubmitButton busy={busy}>Save</SubmitButton><SecondaryButton onClick={() => setEditing(false)}>Cancel</SecondaryButton>
        <div className="w-full"><ErrorPanel error={error} /></div>
      </form>
    </li>
  );
}

function AddBuilding({ onDone }: { onDone: () => void }) {
  const { busy, error, run } = useRun();
  const fe = fieldErrors(error);
  return (
    <form onSubmit={(e) => { e.preventDefault(); const form = e.currentTarget; const d = new FormData(form); void run(async () => { await send("POST", "/admin/buildings", { name: String(d.get("name")), address: String(d.get("address")) }); form.reset(); onDone(); }); }} className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-[1fr_1.5fr_auto] sm:items-end">
      <Field label="New building name" name="name" required error={fe.name?.[0]} />
      <Field label="Address" name="address" required error={fe.address?.[0]} />
      <SubmitButton busy={busy}>Add building</SubmitButton>
      <div className="sm:col-span-3"><ErrorPanel error={fe.name || fe.address ? null : error} /></div>
    </form>
  );
}

function AddFloor({ buildingId, onDone }: { buildingId: string; onDone: () => void }) {
  const { busy, error, run } = useRun();
  const fe = fieldErrors(error);
  return (
    <form onSubmit={(e) => { e.preventDefault(); const form = e.currentTarget; const d = new FormData(form); void run(async () => { await send("POST", "/admin/floors", { building_id: Number(buildingId), number: Number(d.get("number")), label: String(d.get("label")) }); form.reset(); onDone(); }); }} className="flex flex-wrap items-end gap-3">
      <Field label="Add floor: number" name="number" type="number" required error={fe.number?.[0]} hint="0 is the ground floor." />
      <Field label="Label" name="label" required placeholder="Second floor" error={fe.label?.[0]} />
      <SubmitButton busy={busy}>Add floor</SubmitButton>
      {error != null && !fe.number && !fe.label && <div className="w-full"><ErrorPanel error={error} /></div>}
    </form>
  );
}

function FacilityRow({ f, onChanged }: { f: Facility; onChanged: () => void }) {
  const { busy, error, run } = useRun();
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3">
      <span className="font-semibold text-brand-navy">{f.name} {!f.active && <Pill tone="slate">Inactive</Pill>}</span>
      <div className="flex items-center gap-3">
        <ErrorPanel error={error} />
        <SecondaryButton disabled={busy} onClick={() => void run(async () => { await send("PATCH", `/admin/facilities/${f.id}`, { active: !f.active }); onChanged(); })}>{f.active ? "Deactivate" : "Activate"}</SecondaryButton>
      </div>
    </li>
  );
}

function AddFacility({ onDone }: { onDone: () => void }) {
  const { busy, error, run } = useRun();
  const fe = fieldErrors(error);
  return (
    <form onSubmit={(e) => { e.preventDefault(); const form = e.currentTarget; const d = new FormData(form); void run(async () => { await send("POST", "/admin/facilities", { name: String(d.get("name")) }); form.reset(); onDone(); }); }} className="mt-4 flex flex-wrap items-end gap-3 border-t border-slate-100 pt-4">
      <Field label="New facility" name="name" required error={fe.name?.[0]} />
      <SubmitButton busy={busy}>Add facility</SubmitButton>
      {error != null && !fe.name && <div className="w-full"><ErrorPanel error={error} /></div>}
    </form>
  );
}

