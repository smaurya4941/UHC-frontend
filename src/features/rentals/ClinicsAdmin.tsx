"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Field } from "@/components/ui/Field";
import { EmptyState, ErrorBlock, LoadingBlock, PageHeading, SectionCard } from "@/features/appointments/ui";
import { errorText, fieldErrors, send, useQuery } from "./api";
import type { AdminClinic, Building, Floor, Page } from "./types";
import { DataTable, ErrorPanel, inputClass, Labelled, Pager, StatusPill, SubmitButton, textareaClass, useRun } from "./ui";
import { useRouter } from "next/navigation";

export function ClinicsAdmin() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [published, setPublished] = useState("");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const params = new URLSearchParams({ page: String(page), per_page: "20" });
  if (q.trim()) params.set("q", q.trim());
  if (status) params.set("status", status);
  if (published) params.set("published", published);
  const list = useQuery<Page<AdminClinic>>(`/admin/clinics?${params}`);

  return (
    <div className="space-y-6">
      <PageHeading title="Clinics" subtitle="Rentable clinic rooms. Publication and operational status are separate; occupancy is worked out from tenancies and holds." action={<button type="button" onClick={() => setCreating((v) => !v)} aria-expanded={creating} className="min-h-11 rounded-lg bg-brand-blue px-5 text-sm font-semibold text-white hover:bg-brand-blue-dark">{creating ? "Close" : "New clinic"}</button>} />
      {creating && <CreateClinic />}
      <div className="flex flex-wrap items-end gap-3">
        <Labelled label="Search" className="min-w-52 flex-1"><input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Title or room number" className={inputClass} /></Labelled>
        <Labelled label="Status"><select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={inputClass}><option value="">All</option><option value="active">Active</option><option value="maintenance">Maintenance</option><option value="inactive">Inactive</option></select></Labelled>
        <Labelled label="Publication"><select value={published} onChange={(e) => { setPublished(e.target.value); setPage(1); }} className={inputClass}><option value="">All</option><option value="1">Published</option><option value="0">Not published</option></select></Labelled>
      </div>
      {list.error ? <ErrorBlock message={errorText(list.error)} onRetry={list.reload} /> : !list.data ? <LoadingBlock label="Loading clinics…" /> : list.data.data.length === 0 ? (
        <EmptyState image="/clinics/building.webp" alt="The UHC building" title="No clinics match">Change the filters or add a clinic.</EmptyState>
      ) : (
        <>
          <DataTable caption="Clinics" head={["Clinic", "Location", "Area", "Status", "Today", "Public"]}>
            {list.data.data.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-semibold"><Link href={`/admin/clinics/${c.id}`} className="text-brand-blue hover:underline">{c.title}</Link><div className="text-xs font-normal text-slate-500">Room {c.room_number}</div></td>
                <td className="px-4 py-3">{c.building.name}<div className="text-xs text-slate-500">{c.floor.label}</div></td>
                <td className="px-4 py-3">{Number(c.area_sqft)} sq ft</td>
                <td className="px-4 py-3"><StatusPill status={c.operational_status} /></td>
                <td className="px-4 py-3">{c.availability && <StatusPill status={c.availability.status} />}</td>
                <td className="px-4 py-3">{c.published ? "Published" : "Not published"}</td>
              </tr>
            ))}
          </DataTable>
          <Pager meta={list.data.meta} onPage={setPage} />
        </>
      )}
    </div>
  );
}

function CreateClinic() {
  const router = useRouter();
  const floors = useQuery<{ data: Floor[] }>("/admin/floors");
  const buildings = useQuery<{ data: Building[] }>("/admin/buildings");
  const { busy, error, run } = useRun();
  const fe = fieldErrors(error);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? "").trim();
    void run(async () => {
      const res = await send<AdminClinic>("POST", "/admin/clinics", {
        floor_id: Number(text("floor_id")), room_number: text("room_number"), title: text("title"), area_sqft: text("area_sqft"),
        furnishing: text("furnishing") || null, description: text("description") || null,
      });
      router.push(`/admin/clinics/${res.data.id}`);
    });
  }
  const buildingName = (id: string) => buildings.data?.data.find((b) => b.id === id)?.name ?? "";

  return (
    <SectionCard title="New clinic">
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-slate-600">New clinics start unpublished. Add photos, facilities and pricing on the next screen, then publish.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Labelled label="Floor" error={fe.floor_id?.[0]}>
            <select name="floor_id" required defaultValue="" className={inputClass}>
              <option value="" disabled>Choose a floor</option>
              {floors.data?.data.map((f) => <option key={f.id} value={f.id}>{buildingName(f.building_id)} · {f.label}</option>)}
            </select>
          </Labelled>
          <Field label="Room number" name="room_number" required error={fe.room_number?.[0]} hint="Unique within a building." />
          <Field label="Title" name="title" required className="sm:col-span-2" error={fe.title?.[0]} />
          <Field label="Area (sq ft)" name="area_sqft" inputMode="decimal" required error={fe.area_sqft?.[0]} />
          <Field label="Furnishing" name="furnishing" placeholder="Furnished" error={fe.furnishing?.[0]} />
          <Labelled label="Description" className="sm:col-span-2" error={fe.description?.[0]}><textarea name="description" rows={3} className={textareaClass} /></Labelled>
        </div>
        <ErrorPanel error={error} />
        <SubmitButton busy={busy}>Create clinic</SubmitButton>
      </form>
    </SectionCard>
  );
}
