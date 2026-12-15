"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Spinner } from "@/components/ui/Spinner";
import { useQuery } from "@/features/appointments/api";
import { dateShort, modeLabel, time } from "@/features/appointments/format";
import { DoctorPhoto, EmptyState, ErrorBlock, LinkButton, LoadingBlock, PageHeading, Pager, Pill } from "@/features/appointments/ui";
import { consultationError, downloadFile } from "./api";
import { kind, size } from "./Prescriptions";
import type { PrescriptionGroup, PrescriptionVersion } from "./types";

const PER_PAGE = 10;

/**
 * UI-PAT-006: every prescription issued to the signed-in patient, grouped by appointment.
 * Files are downloaded as attachments through the audited endpoint; nothing is previewed in the page.
 */
export function PrescriptionsPage() {
  const [page, setPage] = useState(1);
  const q = useQuery<{ data: PrescriptionGroup[]; meta: { total: number } }>(`/prescriptions?page=${page}&per_page=${PER_PAGE}`);
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);

  async function save(group: PrescriptionGroup, p: PrescriptionVersion) {
    setSaving(p.id);
    setError(null);
    try {
      await downloadFile(`/prescriptions/${p.id}/download`, `prescription-${group.appointment.reference}-v${p.version}`);
    } catch (e) {
      setError(e);
    } finally {
      setSaving(null);
    }
  }

  return (
    <>
      <PageHeading title="Prescriptions" subtitle="Only you and your doctor can open these files. Times are IST." />
      {error != null && (
        <p role="alert" className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-800">
          {consultationError(error)}
        </p>
      )}
      {q.error ? (
        <ErrorBlock message={consultationError(q.error)} onRetry={q.reload} />
      ) : !q.data ? (
        <LoadingBlock label="Loading prescriptions…" />
      ) : q.data.data.length === 0 ? (
        <EmptyState image="/consult/clinic-doctor.webp" alt="A doctor talking with a patient across a desk" title="No prescriptions yet" action={<LinkButton href="/dashboard/appointments" variant="secondary">My appointments</LinkButton>}>
          Prescriptions issued by your doctors will appear here.
        </EmptyState>
      ) : (
        <>
          <ul className="space-y-4">
            {q.data.data.map((g) => (
              <li key={g.appointment.reference} className="rounded-lg bg-white p-5 ring-1 ring-slate-200/70">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="flex items-center gap-3">
                    <DoctorPhoto slug={g.appointment.doctor.slug} name={g.appointment.doctor.name} size="md" />
                    <span>
                      <strong className="block text-brand-navy">{g.appointment.doctor.name}</strong>
                      <span className="text-sm text-slate-600">
                        {dateShort(g.appointment.starts_at)}, {time(g.appointment.starts_at)} · {modeLabel(g.appointment.mode)}
                      </span>
                    </span>
                  </span>
                  <Link href={`/dashboard/appointments/${g.appointment.reference}`} className="text-sm font-semibold text-brand-blue hover:underline">
                    View appointment <span className="font-mono text-xs">{g.appointment.reference}</span>
                  </Link>
                </div>
                <ul className="mt-4 divide-y divide-slate-100 rounded-lg border border-slate-200">
                  {g.versions.map((p, i) => (
                    <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-3 text-sm">
                      <span className="min-w-0">
                        <span className="flex items-center gap-2 font-semibold text-brand-navy">
                          <Icon name="file" className="h-4 w-4 text-brand-blue" /> {kind(p.mime)} · version {p.version}
                          {p.superseded ? <Pill tone="slate">{i > 0 ? `Superseded on ${dateShort(g.versions[i - 1].uploaded_at)}` : "Superseded"}</Pill> : <Pill tone="green">Current</Pill>}
                        </span>
                        <span className="mt-0.5 block text-xs text-slate-600">
                          {size(p.size_bytes)} · issued {dateShort(p.uploaded_at)}, {time(p.uploaded_at)}
                        </span>
                        {p.correction_reason && <span className="mt-0.5 block text-xs text-slate-600">Correction: {p.correction_reason}</span>}
                      </span>
                      <button type="button" onClick={() => void save(g, p)} disabled={saving !== null} className="inline-flex min-h-10 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 font-semibold text-brand-navy hover:border-brand-blue disabled:opacity-60">
                        {saving === p.id ? <Spinner className="h-4 w-4" /> : <Icon name="download" className="h-4 w-4" />} Download
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <Pager page={page} perPage={PER_PAGE} total={q.data.meta.total} onPage={setPage} />
        </>
      )}
    </>
  );
}
