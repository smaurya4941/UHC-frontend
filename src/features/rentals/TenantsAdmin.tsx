"use client";

import { useState } from "react";
import { Field } from "@/components/ui/Field";
import { ConfirmDialog, EmptyState, ErrorBlock, LoadingBlock, PageHeading, SectionCard } from "@/features/appointments/ui";
import { dateTime, errorText, fieldErrors, send, useQuery } from "./api";
import type { Page, Tenant } from "./types";
import { DataTable, ErrorPanel, inputClass, Labelled, Pager, SecondaryButton, SubmitButton, useRun } from "./ui";

function TenantForm({ tenant, onDone, onCancel }: { tenant?: Tenant; onDone: () => void; onCancel: () => void }) {
  const [name, setName] = useState(tenant?.name ?? "");
  const [phone, setPhone] = useState(tenant?.phone ?? "");
  const [email, setEmail] = useState(tenant?.email ?? "");
  const { busy, error, run } = useRun();
  const f = fieldErrors(error);
  const identityChanged = !!tenant && tenant.verified && (name !== tenant.name || phone !== tenant.phone || (email || "") !== (tenant.email ?? ""));
  return (
    <form className="space-y-4" onSubmit={(ev) => { ev.preventDefault(); void run(async () => { await send(tenant ? "PATCH" : "POST", tenant ? `/admin/tenants/${tenant.id}` : "/admin/tenants", { name, phone, email: email || null }); onDone(); }); }}>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Full name" value={name} onChange={(e) => setName(e.target.value)} required error={f.name?.[0]} />
        <Field label="Mobile" value={phone} onChange={(e) => setPhone(e.target.value)} required inputMode="tel" error={f.phone?.[0]} />
        <Field label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={f.email?.[0]} />
      </div>
      {identityChanged && <p role="status" className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">Changing the name, mobile or email cancels this tenant&rsquo;s verification. Verify them again after saving.</p>}
      <ErrorPanel error={error} />
      <div className="flex gap-2"><SubmitButton busy={busy}>{tenant ? "Save tenant" : "Create tenant"}</SubmitButton><SecondaryButton onClick={onCancel}>Cancel</SecondaryButton></div>
    </form>
  );
}

export function TenantsAdmin() {
  const [q, setQ] = useState("");
  const [verified, setVerified] = useState("");
  const [page, setPage] = useState(1);
  const [mode, setMode] = useState<"create" | Tenant | null>(null);
  const [verify, setVerify] = useState<Tenant | null>(null);
  const [link, setLink] = useState<Tenant | null>(null);
  const [ref, setRef] = useState("");
  const [userId, setUserId] = useState("");
  const p = new URLSearchParams({ page: String(page), per_page: "20" });
  if (q.trim()) p.set("q", q.trim());
  if (verified) p.set("verified", verified);
  const list = useQuery<Page<Tenant>>(`/admin/tenants?${p}`);
  return (
    <div className="space-y-6">
      <PageHeading title="Tenants" subtitle="People or practices who rent a clinic. Verify identity before a clinic is allocated." action={<SecondaryButton onClick={() => setMode("create")}>Add a tenant</SecondaryButton>} />
      {mode && <SectionCard title={mode === "create" ? "New tenant" : `Edit ${mode.name}`}><TenantForm key={mode === "create" ? "new" : mode.id} tenant={mode === "create" ? undefined : mode} onCancel={() => setMode(null)} onDone={() => { setMode(null); list.reload(); }} /></SectionCard>}
      <div className="flex flex-wrap items-end gap-3">
        <Labelled label="Search" className="min-w-52 flex-1"><input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Name, mobile or email" className={inputClass} /></Labelled>
        <Labelled label="Verification"><select value={verified} onChange={(e) => { setVerified(e.target.value); setPage(1); }} className={inputClass}><option value="">All</option><option value="1">Verified</option><option value="0">Not verified</option></select></Labelled>
      </div>
      {list.error ? <ErrorBlock message={errorText(list.error)} onRetry={list.reload} /> : !list.data ? <LoadingBlock label="Loading tenants…" /> : list.data.data.length === 0 ? (
        <EmptyState image="/clinics/waiting-lounge.webp" alt="The clinic waiting lounge" title="No tenants yet" />
      ) : (
        <>
          <DataTable caption="Tenants" head={["Tenant", "Contact", "Verification", "Portal account", "Actions"]}>
            {list.data.data.map((t) => (
              <tr key={t.id}>
                <td className="px-4 py-3 font-semibold">{t.name}</td>
                <td className="px-4 py-3">{t.phone}<div className="text-xs text-slate-500">{t.email ?? "no email"}</div></td>
                <td className="px-4 py-3">{t.verified ? <span className="font-semibold text-emerald-800">Verified {dateTime(t.verified_at)}<span className="block text-xs font-normal text-slate-500">Ref: {t.verification_reference}</span></span> : <span className="text-amber-800">Not verified</span>}</td>
                <td className="px-4 py-3">{t.user_id ? "Linked" : "None"}</td>
                <td className="px-4 py-3"><div className="flex flex-wrap gap-2"><SecondaryButton onClick={() => setMode(t)}>Edit</SecondaryButton>{!t.verified && <SecondaryButton onClick={() => { setRef(""); setVerify(t); }}>Verify…</SecondaryButton>}{!t.user_id && <SecondaryButton onClick={() => { setUserId(""); setLink(t); }}>Link account…</SecondaryButton>}</div></td>
              </tr>
            ))}
          </DataTable>
          <Pager meta={list.data.meta} onPage={setPage} />
        </>
      )}
      <ConfirmDialog open={!!verify} onClose={() => setVerify(null)} title={`Verify ${verify?.name ?? ""}`} confirmLabel="Mark as verified"
        onConfirm={async () => { await send("POST", `/admin/tenants/${verify!.id}/verify`, { verification_reference: ref }).catch((e) => { throw new Error(errorText(e)); }); setVerify(null); list.reload(); }}>
        <p className="mt-2 text-sm text-slate-600">Check the tenant&rsquo;s identity document in person, then record a reference (for example the document type and last four digits). Do not store the document itself here.</p>
        <Field className="mt-3" label="Verification reference" value={ref} onChange={(e) => setRef(e.target.value)} required />
      </ConfirmDialog>
      <ConfirmDialog open={!!link} onClose={() => setLink(null)} title={`Link ${link?.name ?? ""} to a portal account`} confirmLabel="Link account"
        checkbox="I have confirmed this account belongs to this tenant"
        onConfirm={async ({ checked }) => { await send("POST", `/admin/tenants/${link!.id}/link-user`, { user_id: Number(userId), identity_confirmed: checked }).catch((e) => { throw new Error(errorText(e)); }); setLink(null); list.reload(); }}>
        <p className="mt-2 text-sm text-slate-600">Linking gives the tenant access to their own tenancy details. Enter the account&rsquo;s user number from the Patients or Staff list.</p>
        <Field className="mt-3" label="User number" inputMode="numeric" value={userId} onChange={(e) => setUserId(e.target.value)} required />
      </ConfirmDialog>
    </div>
  );
}
