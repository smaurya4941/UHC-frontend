"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Spinner } from "@/components/ui/Spinner";
import { useQuery } from "@/features/appointments/api";
import { dateShort, time } from "@/features/appointments/format";
import type { Appointment } from "@/features/appointments/types";
import { ErrorBlock, Pill, SectionCard } from "@/features/appointments/ui";
import { consultationError, downloadFile, fieldMessage, upload } from "./api";
import type { PrescriptionVersion } from "./types";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["application/pdf", "image/jpeg", "image/png"];
export const kind = (mime: string) => (mime === "application/pdf" ? "PDF" : mime === "image/png" ? "PNG image" : "JPEG image");
export const size = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

/** Prescription versions: the patient and the assigned doctor only. The doctor can upload; everyone downloads as a file. */
export function PrescriptionsPanel({ appointment: a, onChanged }: { appointment: Appointment; onChanged: () => void }) {
  const q = useQuery<{ data: PrescriptionVersion[] }>(`/appointments/${encodeURIComponent(a.reference)}/prescriptions`);
  const [file, setFile] = useState<File | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [clientError, setClientError] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const list = q.data?.data ?? [];
  const canUpload = a.allowed_actions.includes("upload_prescription");
  const relevant = a.status === "in_progress" || a.status === "completed" || list.length > 0;
  if (!relevant) return null;

  function pick(f: File | null) {
    setClientError(null);
    setError(null);
    if (f && !TYPES.includes(f.type)) {
      setClientError("Choose a PDF, JPEG or PNG file.");
      setFile(null);
    } else if (f && f.size > MAX_BYTES) {
      setClientError("The file is larger than 5 MB.");
      setFile(null);
    } else setFile(f);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!file || busy) return;
    if (list.length > 0 && reason.trim() === "") return setClientError("Explain what changed in this corrected version.");
    setBusy(true);
    setError(null);
    setClientError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      if (reason.trim()) form.append("correction_reason", reason.trim());
      await upload(`/appointments/${encodeURIComponent(a.reference)}/prescriptions`, form);
      setFile(null);
      setReason("");
      if (input.current) input.current.value = "";
      q.reload();
      onChanged();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  async function save(p: PrescriptionVersion) {
    setSaving(p.id);
    setError(null);
    try {
      await downloadFile(`/prescriptions/${p.id}/download`, `prescription-${a.reference}-v${p.version}`);
    } catch (err) {
      setError(err);
    } finally {
      setSaving(null);
    }
  }

  const fileError = clientError ?? fieldMessage(error, "file");
  return (
    <SectionCard title="Prescription">
      {q.error ? (
        <ErrorBlock message={consultationError(q.error)} onRetry={q.reload} />
      ) : !q.data ? (
        <p className="text-sm text-slate-600">Loading…</p>
      ) : (
        <div className="space-y-4 text-sm text-slate-700">
          {list.length === 0 ? (
            <p>{canUpload ? "No prescription has been uploaded yet." : "The doctor has not uploaded a prescription yet. You will be notified when it is ready."}</p>
          ) : (
            <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
              {list.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 font-semibold text-brand-navy">
                      <Icon name="file" className="h-4 w-4 text-brand-blue" /> Version {p.version}
                      {p.superseded ? <Pill tone="slate">Replaced</Pill> : <Pill tone="green">Current</Pill>}
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-600">
                      {kind(p.mime)} · {size(p.size_bytes)} · {dateShort(p.uploaded_at)}, {time(p.uploaded_at)} IST{p.uploaded_by ? ` · ${p.uploaded_by}` : ""}
                    </span>
                    {p.correction_reason && <span className="mt-0.5 block text-xs text-slate-600">Correction: {p.correction_reason}</span>}
                  </span>
                  <button type="button" onClick={() => void save(p)} disabled={saving !== null} className="inline-flex min-h-10 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 font-semibold text-brand-navy hover:border-brand-blue disabled:opacity-60">
                    {saving === p.id ? <Spinner className="h-4 w-4" /> : <Icon name="download" className="h-4 w-4" />} Download
                  </button>
                </li>
              ))}
            </ul>
          )}

          {canUpload && (
            <form onSubmit={submit} className="space-y-3 border-t border-slate-100 pt-4" noValidate>
              <div>
                <label htmlFor="rx-file" className="mb-1 block text-sm font-medium text-slate-800">
                  {list.length ? "Upload a corrected version" : "Upload prescription"}
                </label>
                <input
                  id="rx-file"
                  ref={input}
                  type="file"
                  accept="application/pdf,image/jpeg,image/png"
                  onChange={(e) => pick(e.target.files?.[0] ?? null)}
                  aria-invalid={!!fileError}
                  className="block w-full rounded-md border border-slate-500 bg-white p-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:font-semibold"
                />
                <p className="mt-1 text-xs text-slate-500">PDF, JPEG or PNG, up to 5 MB. Only you and the patient can open it.</p>
                {fileError && <p className="mt-1 text-sm text-red-700">{fileError}</p>}
              </div>
              {list.length > 0 && (
                <div>
                  <label htmlFor="rx-reason" className="mb-1 block text-sm font-medium text-slate-800">
                    What changed? <span className="text-red-700">*</span>
                  </label>
                  <textarea id="rx-reason" rows={2} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} className="block w-full rounded-md border border-slate-500 px-3 py-2 text-base text-brand-navy focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/30" />
                  {fieldMessage(error, "correction_reason") && <p className="mt-1 text-sm text-red-700">{fieldMessage(error, "correction_reason")}</p>}
                  <p className="mt-1 text-xs text-slate-500">The earlier version is kept and marked as replaced.</p>
                </div>
              )}
              <button type="submit" disabled={!file || busy} className="inline-flex min-h-11 items-center gap-2 rounded-md bg-brand-blue px-5 font-semibold text-white hover:bg-brand-blue-dark disabled:opacity-60">
                {busy ? <Spinner className="h-4 w-4" /> : <Icon name="plus" className="h-4 w-4" />} Upload
              </button>
            </form>
          )}
          {error != null && !fieldMessage(error, "file", "correction_reason") && (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 font-medium text-red-800">
              {consultationError(error)}
            </p>
          )}
        </div>
      )}
    </SectionCard>
  );
}
