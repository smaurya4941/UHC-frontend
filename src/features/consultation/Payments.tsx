"use client";

import { useRef, useState } from "react";
import { Field, SelectField } from "@/components/ui/Field";
import { Spinner } from "@/components/ui/Spinner";
import { newKey, post, useQuery } from "@/features/appointments/api";
import { dateShort, fee, PAYMENT, rupees, time } from "@/features/appointments/format";
import type { Appointment } from "@/features/appointments/types";
import { Dialog, ErrorBlock, Pill, SectionCard } from "@/features/appointments/ui";
import { consultationError, fieldMessage } from "./api";
import type { PaymentEvent, PaymentView } from "./types";

const METHOD: Record<string, string> = { cash: "Cash", upi: "UPI", card_offline: "Card (at the desk)", other: "Other" };
const TYPE: Record<PaymentEvent["type"], string> = { received: "Payment received", reversed: "Entry reversed", refunded: "Refunded" };

/** "2026-12-14T10:30" typed in the browser means IST, whatever the device's zone is. */
const istIso = (local: string) => (local ? `${local}:00+05:30` : undefined);

/**
 * Reception and admin: record the payment received in person, see the ledger, and (admin) reverse or refund.
 * Buttons come from the API's allowed_actions. There is no online payment: staff record what they received.
 */
export function PaymentPanel({ appointment: a, onChanged }: { appointment: Appointment; onChanged: () => void }) {
  const q = useQuery<{ data: PaymentView }>(`/appointments/${encodeURIComponent(a.reference)}/payments`);
  const [method, setMethod] = useState("cash");
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [receivedAt, setReceivedAt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [correction, setCorrection] = useState<{ kind: "reverse" | "refund"; event: PaymentEvent } | null>(null);
  // One key per intention: a retry of the same click reuses it (no double receipt); a new attempt after success gets a new one.
  const key = useRef(newKey());

  const view = q.data?.data;
  const refresh = () => {
    q.reload();
    onChanged();
  };

  async function record(e: React.FormEvent) {
    e.preventDefault();
    if (!view || busy) return;
    if (method === "other" && note.trim() === "") return setError(new Error("Describe how the payment was received."));
    setBusy(true);
    setError(null);
    try {
      await post(
        `/appointments/${encodeURIComponent(a.reference)}/payments`,
        { amount_minor: view.fee_minor, method, reference: reference.trim() || undefined, note: note.trim() || undefined, received_at: istIso(receivedAt) },
        key.current,
      );
      key.current = newKey();
      setReference("");
      setNote("");
      setReceivedAt("");
      refresh();
    } catch (err) {
      setError(err);
      // The server says the state already changed (someone else recorded it): show the new state.
      if (err instanceof Error && "code" in err && ["PAYMENT_ALREADY_RECORDED", "INVALID_TRANSITION"].includes(String((err as { code: string }).code))) refresh();
    } finally {
      setBusy(false);
    }
  }

  const latestReceipt = view?.events?.[0]?.type === "received" ? view.events[0] : null;
  const allowed = (x: string) => view?.allowed_actions.includes(x) ?? false;
  const note_ = method === "other";

  return (
    <SectionCard title="Payment">
      {q.error ? (
        <ErrorBlock message={consultationError(q.error)} onRetry={q.reload} />
      ) : !view ? (
        <p className="text-sm text-slate-600">Loading…</p>
      ) : (
        <div className="space-y-4 text-sm text-slate-700">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Pill tone={PAYMENT[view.status].tone} icon="rupee">
              {PAYMENT[view.status].label}
            </Pill>
            <span className="font-semibold text-brand-navy">Fee {fee(view.fee_minor)}</span>
          </div>
          <p className="text-xs text-slate-500">Payments are received in person and recorded here. Cancelling or completing a consultation does not change its payment status.</p>

          {allowed("record_payment") && (
            <form onSubmit={record} className="space-y-3 rounded-lg border border-slate-200 p-4" noValidate>
              <p className="font-semibold text-brand-navy">Record a payment</p>
              <Field label="Amount (full fee, ₹)" value={rupees(view.fee_minor)} readOnly hint="The full fee is recorded in one payment." />
              <SelectField label="Method" value={method} onChange={(e) => setMethod(e.target.value)} error={fieldMessage(error, "method")}>
                {Object.entries(METHOD).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </SelectField>
              <Field label="Receipt or reference (optional)" value={reference} maxLength={80} onChange={(e) => setReference(e.target.value)} error={fieldMessage(error, "reference")} />
              <Field
                label={note_ ? "How was it received?" : "Note (optional)"}
                required={note_}
                value={note}
                maxLength={255}
                onChange={(e) => setNote(e.target.value)}
                error={fieldMessage(error, "note")}
              />
              <Field label="Received at (optional, IST)" type="datetime-local" value={receivedAt} onChange={(e) => setReceivedAt(e.target.value)} hint="Leave empty for now." error={fieldMessage(error, "received_at")} />
              <button type="submit" disabled={busy} className="inline-flex min-h-11 items-center gap-2 rounded-md bg-brand-blue px-5 font-semibold text-white hover:bg-brand-blue-dark disabled:opacity-60">
                {busy && <Spinner className="h-4 w-4" />} Record {fee(view.fee_minor)} received
              </button>
            </form>
          )}
          {!allowed("record_payment") && view.status === "unpaid" && view.blocked_reason.record_payment === "INVALID_TRANSITION" && (
            <p className="rounded-lg bg-slate-50 p-3">A payment can be recorded once the appointment is confirmed.</p>
          )}
          {error != null && !fieldMessage(error, "method", "reference", "note", "received_at") && (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 font-medium text-red-800">
              {consultationError(error)}
            </p>
          )}

          {latestReceipt && (allowed("reverse_payment") || allowed("refund_payment")) && (
            <div className="flex flex-wrap gap-2">
              {allowed("reverse_payment") && (
                <button type="button" onClick={() => setCorrection({ kind: "reverse", event: latestReceipt })} className="min-h-10 rounded-md border border-slate-300 bg-white px-4 font-semibold text-brand-navy hover:border-brand-blue">
                  Reverse entry
                </button>
              )}
              {allowed("refund_payment") && (
                <button type="button" onClick={() => setCorrection({ kind: "refund", event: latestReceipt })} className="min-h-10 rounded-md border border-red-300 bg-white px-4 font-semibold text-red-800 hover:bg-red-50">
                  Refund
                </button>
              )}
            </div>
          )}

          {view.events && view.events.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Payment ledger, newest first</caption>
                <thead className="text-xs text-slate-600">
                  <tr>
                    <th scope="col" className="py-2 pr-3 font-semibold">Entry</th>
                    <th scope="col" className="py-2 pr-3 font-semibold">Amount</th>
                    <th scope="col" className="py-2 pr-3 font-semibold">When</th>
                    <th scope="col" className="py-2 font-semibold">By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {view.events.map((ev) => (
                    <tr key={ev.id} className="align-top">
                      <td className="py-2 pr-3">
                        <strong className="block text-brand-navy">{TYPE[ev.type]}</strong>
                        <span className="block text-xs text-slate-600">
                          {[ev.method ? METHOD[ev.method] : null, ev.reference, ev.note, ev.reason].filter(Boolean).join(" · ")}
                        </span>
                      </td>
                      <td className="py-2 pr-3 whitespace-nowrap">{fee(ev.amount_minor)}</td>
                      <td className="py-2 pr-3 whitespace-nowrap">
                        {dateShort(ev.received_at ?? ev.created_at)}, {time(ev.received_at ?? ev.created_at)}
                      </td>
                      <td className="py-2">{ev.recorded_by ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {correction && (
        <CorrectionDialog
          kind={correction.kind}
          event={correction.event}
          onClose={() => setCorrection(null)}
          onDone={() => {
            setCorrection(null);
            refresh();
          }}
          onStale={refresh}
        />
      )}
    </SectionCard>
  );
}

/** Admin only: reverse or refund the current receipt. Needs a reason and the admin's password again. */
function CorrectionDialog({ kind, event, onClose, onDone, onStale }: { kind: "reverse" | "refund"; event: PaymentEvent; onClose: () => void; onDone: () => void; onStale: () => void }) {
  const [reason, setReason] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const key = useRef(newKey());
  const refund = kind === "refund";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (reason.trim().length < 5) return setError(new Error("Give a reason of at least 5 characters."));
    if (!password) return setError(new Error("Enter your password to confirm."));
    setBusy(true);
    setError(null);
    try {
      await post(`/payments/${event.id}/${kind}`, { reason: reason.trim(), password }, key.current);
      onDone();
    } catch (err) {
      setError(err);
      if (err instanceof Error && "code" in err && (err as { code: string }).code === "PAYMENT_NOT_PAID") onStale();
      key.current = newKey();
    } finally {
      setBusy(false);
      setPassword("");
    }
  }

  const passwordError = fieldMessage(error, "password");
  const reasonError = fieldMessage(error, "reason");
  return (
    <Dialog open onClose={onClose} title={refund ? "Refund this payment?" : "Reverse this entry?"}>
      <form onSubmit={submit} className="mt-2 space-y-4 text-sm text-slate-600" noValidate>
        <p>
          {refund
            ? `Use this when the ${fee(event.amount_minor)} was handed back to the patient.`
            : `Use this when the ${fee(event.amount_minor)} entry was recorded by mistake.`}{" "}
          The original entry stays in the ledger and a new entry is added. This cannot be undone.
        </p>
        <Field label="Reason" required value={reason} maxLength={500} onChange={(e) => setReason(e.target.value)} error={reasonError} />
        <Field label="Your password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} error={passwordError} hint="Needed to confirm a change to money records." />
        {error != null && !passwordError && !reasonError && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 font-medium text-red-800">
            {consultationError(error)}
          </p>
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} disabled={busy} className="min-h-11 rounded-md px-5 font-semibold text-brand-navy hover:bg-slate-100">
            Keep it as it is
          </button>
          <button type="submit" disabled={busy} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-red-700 px-5 font-semibold text-white hover:bg-red-800 disabled:opacity-60">
            {busy && <Spinner className="h-4 w-4" />} {refund ? "Refund payment" : "Reverse entry"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
