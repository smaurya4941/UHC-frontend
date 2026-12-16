"use client";

import { useState } from "react";
import { Field } from "@/components/ui/Field";
import { ConfirmDialog, EmptyState, ErrorBlock, LoadingBlock, PageHeading, Pill, SectionCard } from "@/features/appointments/ui";
import { errorText, fieldErrors, send, useQuery } from "@/features/rentals/api";
import { ErrorPanel, inputClass, Labelled, SecondaryButton, SubmitButton, textareaClass, useRun } from "@/features/rentals/ui";
import type { Testimonial } from "./types";

function TestimonialForm({ item, onDone, onCancel }: { item?: Testimonial; onDone: () => void; onCancel: () => void }) {
  const [name, setName] = useState(item?.author_name ?? "");
  const [role, setRole] = useState<Testimonial["author_role"]>(item?.author_role ?? "patient");
  const [title, setTitle] = useState(item?.author_title ?? "");
  const [quote, setQuote] = useState(item?.quote ?? "");
  const [order, setOrder] = useState(String(item?.sort_order ?? 0));
  const [published, setPublished] = useState(item?.is_published ?? false);
  const { busy, error, run } = useRun();
  const f = fieldErrors(error);
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        void run(async () => {
          await send(item ? "PATCH" : "POST", item ? `/admin/testimonials/${item.id}` : "/admin/testimonials", {
            author_name: name, author_role: role, author_title: title.trim() || null, quote, sort_order: Number(order) || 0, is_published: published,
          });
          onDone();
        });
      }}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} error={f.author_name?.[0]} />
        <Labelled label="Role" error={f.author_role?.[0]}><select value={role} onChange={(e) => setRole(e.target.value as Testimonial["author_role"])} className={inputClass}><option value="patient">Patient</option><option value="doctor">Doctor</option></select></Labelled>
        <Field label="Title (optional)" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} hint="For example, Cardiologist" error={f.author_title?.[0]} />
      </div>
      <Labelled label="Quote" error={f.quote?.[0]} hint={`${quote.length}/400. Use only words the person agreed to share.`}>
        <textarea value={quote} onChange={(e) => setQuote(e.target.value)} required minLength={10} maxLength={400} rows={3} className={textareaClass} />
      </Labelled>
      <div className="flex flex-wrap items-end gap-6">
        <Field label="Display order" type="number" min={0} max={65000} value={order} onChange={(e) => setOrder(e.target.value)} hint="Smaller numbers come first." error={f.sort_order?.[0]} className="w-40" />
        <label className="flex min-h-11 items-center gap-2 text-sm font-medium"><input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} className="h-5 w-5" /> Show on the public site</label>
      </div>
      <ErrorPanel error={error} />
      <div className="flex gap-2"><SubmitButton busy={busy}>{item ? "Save testimonial" : "Add testimonial"}</SubmitButton><SecondaryButton onClick={onCancel}>Cancel</SecondaryButton></div>
    </form>
  );
}

export function TestimonialsAdmin() {
  const list = useQuery<{ data: Testimonial[] }>("/admin/testimonials");
  const [mode, setMode] = useState<"create" | Testimonial | null>(null);
  const [remove, setRemove] = useState<Testimonial | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);

  async function toggle(t: Testimonial) {
    setRowError(null);
    try {
      await send("PATCH", `/admin/testimonials/${t.id}`, { is_published: !t.is_published });
      list.reload();
    } catch (e) {
      setRowError(errorText(e));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeading title="Testimonials" subtitle="Quotes shown on the home and Consult pages. Only published ones are public." action={<SecondaryButton onClick={() => setMode("create")}>Add a testimonial</SecondaryButton>} />
      {mode && <SectionCard title={mode === "create" ? "New testimonial" : `Edit ${mode.author_name}`}><TestimonialForm key={mode === "create" ? "new" : mode.id} item={mode === "create" ? undefined : mode} onCancel={() => setMode(null)} onDone={() => { setMode(null); list.reload(); }} /></SectionCard>}
      {rowError && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-900">{rowError}</p>}
      {list.error ? <ErrorBlock message={errorText(list.error)} onRetry={list.reload} /> : !list.data ? <LoadingBlock label="Loading testimonials…" /> : list.data.data.length === 0 ? (
        <EmptyState image="/clinics/waiting-lounge.webp" alt="The clinic waiting lounge" title="No testimonials yet" />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {list.data.data.map((t) => (
            <li key={t.id} className="flex flex-col gap-3 rounded-lg bg-white p-5 ring-1 ring-slate-200/70">
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold text-brand-navy">{t.author_name}<span className="ml-2 text-sm font-normal text-slate-600">{t.author_title ?? (t.author_role === "doctor" ? "Doctor" : "Patient")}</span></p>
                <Pill tone={t.is_published ? "green" : "slate"}>{t.is_published ? "Published" : "Draft"}</Pill>
              </div>
              <blockquote className="text-slate-700">&ldquo;{t.quote}&rdquo;</blockquote>
              <div className="mt-auto flex flex-wrap items-center gap-2">
                <SecondaryButton onClick={() => void toggle(t)}>{t.is_published ? "Unpublish" : "Publish"}</SecondaryButton>
                <SecondaryButton onClick={() => setMode(t)}>Edit</SecondaryButton>
                <SecondaryButton onClick={() => setRemove(t)}>Delete</SecondaryButton>
                <span className="ml-auto text-xs text-slate-500">Order {t.sort_order}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={remove !== null}
        title="Delete this testimonial?"
        confirmLabel="Delete testimonial"
        cancelLabel="Keep it"
        danger
        onClose={() => setRemove(null)}
        onConfirm={async () => { if (remove) { await send("DELETE", `/admin/testimonials/${remove.id}`); setRemove(null); list.reload(); } }}
      >
        <p className="mt-2 text-sm text-slate-600">It is removed from the public site straight away. The deletion is recorded in the audit log. Unpublish instead if you may want it back.</p>
      </ConfirmDialog>
    </div>
  );
}
