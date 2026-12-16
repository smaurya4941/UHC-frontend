"use client";

import { useMemo, useState } from "react";
import { ErrorBlock, LoadingBlock, PageHeading, SectionCard } from "@/features/appointments/ui";
import { dateTime, errorText, fieldErrors, send, useQuery } from "@/features/rentals/api";
import { ErrorPanel, inputClass, Labelled, SecondaryButton, SubmitButton, useRun } from "@/features/rentals/ui";
import type { SettingItem, SettingsResponse, SettingValue } from "./types";

/** What the person is typing: numbers and lists stay text until saved, so half-typed input is never lost. */
type Draft = Record<string, string>;

const toDraft = (v: SettingValue): string => (Array.isArray(v) ? v.join(", ") : String(v));
const parseList = (text: string) => text.split(/[\s,]+/).filter(Boolean);

function parse(item: SettingItem, text: string): SettingValue {
  if (item.type === "int") return text.trim() === "" ? NaN : Number(text);
  if (item.type === "int_list") return parseList(text).map(Number);
  if (item.type === "host_list") return parseList(text);
  return text;
}

const same = (a: SettingValue, b: SettingValue) => JSON.stringify(a) === JSON.stringify(b);

export function SettingsAdmin() {
  const q = useQuery<SettingsResponse>("/admin/settings");
  if (q.error) return <ErrorBlock message={errorText(q.error)} onRetry={q.reload} />;
  if (!q.data) return <LoadingBlock label="Loading settings…" />;
  return <SettingsForm key={q.updatedAt} groups={q.data.data.groups} items={q.data.data.items} onSaved={q.reload} />;
}

function SettingsForm({ groups, items, onSaved }: { groups: string[]; items: SettingItem[]; onSaved: () => void }) {
  const [draft, setDraft] = useState<Draft>(() => Object.fromEntries(items.map((i) => [i.key, toDraft(i.value)])));
  const [reason, setReason] = useState("");
  const [saved, setSaved] = useState<string[] | null>(null);
  const { busy, error, run } = useRun();
  const f = fieldErrors(error);

  const changes = useMemo(() => Object.fromEntries(items.filter((i) => i.editable && !same(parse(i, draft[i.key]), i.value)).map((i) => [i.key, parse(i, draft[i.key])])), [items, draft]);
  const count = Object.keys(changes).length;
  const err = (key: string) => Object.entries(f).find(([k]) => k === `values.${key}` || k.startsWith(`values.${key}.`))?.[1]?.[0];

  async function save() {
    setSaved(null);
    const res = await run(() => send<unknown, { changed: string[] }>("PATCH", "/admin/settings", { values: changes, reason: reason.trim() || undefined }));
    if (res) {
      setSaved(res.meta?.changed ?? []);
      setReason("");
      onSaved();
    }
  }

  return (
    <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); if (count > 0) void save(); }}>
      <PageHeading title="Settings" subtitle="Business rules used across booking, video consultations and Rent a Clinic. Every change is recorded in the audit log." />
      {groups.map((group) => {
        const rows = items.filter((i) => i.group === group);
        if (rows.length === 0) return null;
        return (
          <SectionCard key={group} title={group}>
            <div className="grid gap-5 md:grid-cols-2">
              {rows.map((i) => (
                <Labelled
                  key={i.key}
                  label={i.label}
                  error={err(i.key)}
                  hint={<>{i.help}{i.help ? " " : ""}{i.type === "int" && i.min !== null ? `Allowed: ${i.min} to ${i.max}. ` : ""}Default: {toDraft(i.default)}.{i.changed_at ? ` Last changed ${dateTime(i.changed_at)}.` : ""}</>}
                >
                  {i.type === "text" && i.key === "site.address" ? (
                    <textarea rows={2} value={draft[i.key]} disabled={!i.editable} onChange={(e) => setDraft({ ...draft, [i.key]: e.target.value })} className={`${inputClass} py-2`} />
                  ) : (
                    <input
                      value={draft[i.key]}
                      disabled={!i.editable}
                      inputMode={i.type === "int" ? "numeric" : undefined}
                      onChange={(e) => setDraft({ ...draft, [i.key]: e.target.value })}
                      aria-invalid={!!err(i.key)}
                      className={`${inputClass} ${!i.editable ? "bg-slate-100 text-slate-600" : ""}`}
                    />
                  )}
                  {(i.type === "int_list" || i.type === "host_list") && i.editable && <span className="mt-1 block text-xs font-normal text-slate-500">Separate values with commas.</span>}
                </Labelled>
              ))}
            </div>
          </SectionCard>
        );
      })}
      <SectionCard title="Save changes">
        <div className="space-y-4">
          <Labelled label="Reason (optional, kept in the audit log)"><input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} className={inputClass} /></Labelled>
          <ErrorPanel error={error} />
          {saved && <p role="status" className="rounded-md bg-green-50 p-3 text-sm font-semibold text-green-900">{saved.length === 0 ? "Nothing needed saving." : `Saved ${saved.length} setting${saved.length === 1 ? "" : "s"}. New rules apply immediately.`}</p>}
          <div className="flex flex-wrap items-center gap-3">
            <SubmitButton busy={busy}>{count > 0 ? `Save ${count} change${count === 1 ? "" : "s"}` : "No changes to save"}</SubmitButton>
            {count > 0 && <SecondaryButton onClick={() => setDraft(Object.fromEntries(items.map((i) => [i.key, toDraft(i.value)])))}>Discard changes</SecondaryButton>}
          </div>
        </div>
      </SectionCard>
    </form>
  );
}
