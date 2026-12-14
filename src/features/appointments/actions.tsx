"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Spinner } from "@/components/ui/Spinner";
import { ApiError } from "@/lib/api";
import { errorText, post, useClock, useSiteInfo } from "./api";
import { blockedText, dateShort, range, time, type Audience } from "./format";
import type { Appointment, RescheduleRequest } from "./types";
import { ConfirmDialog } from "./ui";

type Look = "primary" | "neutral" | "danger";
const LOOK: Record<Look, string> = {
  primary: "bg-brand-blue text-white hover:bg-brand-blue-dark",
  neutral: "border border-slate-300 bg-white text-brand-navy hover:border-brand-blue",
  danger: "border border-red-300 bg-white text-red-800 hover:bg-red-50",
};

const ICON: Record<string, IconName> = { confirm: "check", reject: "x", cancel: "x", check_in: "check", start: "video", complete: "check", no_show: "alert", reschedule: "calendar", approve: "check", withdraw: "x" };

function Button({ label, look, icon, busy, compact, onClick, href }: { label: string; look: Look; icon?: IconName; busy?: boolean; compact?: boolean; onClick?: () => void; href?: string }) {
  const cls = `inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:opacity-60 ${compact ? "min-h-9 px-3 text-sm" : "min-h-12 w-full px-4 text-sm"} ${LOOK[look]}`;
  const inner = (
    <>
      {busy ? <Spinner className="h-4 w-4" /> : icon && <Icon name={icon} className="h-4 w-4" />}
      {label}
    </>
  );
  return href ? (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  ) : (
    <button type="button" onClick={onClick} disabled={busy} className={cls}>
      {inner}
    </button>
  );
}

/** After a failed action, refresh the screen when the failure means "someone else already changed it". */
const STALE = new Set(["BOOKING_EXPIRED", "INVALID_TRANSITION", "ALREADY_CHECKED_IN", "RESCHEDULE_EXPIRED"]);

type Props = {
  appointment: Appointment;
  audience: Audience;
  /** Area prefix for links, e.g. "/dashboard" or "/reception". */
  base: string;
  onChanged: (updated?: Appointment) => void;
  compact?: boolean;
  /** Show only these actions (the quick actions on a list row). */
  only?: string[];
};

/**
 * The action buttons of one appointment, built from the API's `allowed_actions`.
 * The UI never decides who may do what: it shows what the server says is allowed right now, and
 * explains (blocked_reason) the actions that are not. The server re-checks every click under a lock.
 */
export function AppointmentActions({ appointment: a, audience, base, onChanged, compact, only }: Props) {
  const clock = useClock(60_000);
  const site = useSiteInfo();
  const [dialog, setDialog] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pending = a.status === "pending_confirmation";
  const cutoffMs = (site?.booking.cancel_cutoff_hours ?? 2) * 3_600_000;
  const insideCutoff = audience === "staff" && a.status === "confirmed" && clock !== null && new Date(a.starts_at).getTime() - clock < cutoffMs;
  // Staff may start a reschedule only through the patient's own screen; they approve or decline requests.
  const wanted = (a.allowed_actions as string[]).filter((x) => (only ? only.includes(x) : true) && (x !== "reschedule" || audience === "patient"));

  async function run(action: string, body: object = {}) {
    try {
      const updated = await post<Appointment>(`/appointments/${a.reference}/${action.replace("_", "-")}`, body);
      onChanged(updated);
    } catch (e) {
      if (e instanceof ApiError && STALE.has(e.code)) onChanged();
      throw new Error(errorText(e));
    }
  }
  async function quick(action: string) {
    if (busy) return;
    setBusy(action);
    setError(null);
    try {
      await run(action);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  const label: Record<string, string> = {
    confirm: "Confirm",
    reject: "Decline",
    cancel: audience === "patient" ? (pending ? "Cancel request" : "Cancel appointment") : "Cancel",
    check_in: "Check in",
    start: "Start consultation",
    complete: "Complete consultation",
    no_show: "Mark no-show",
    reschedule: "Request a new time",
  };
  const look = (x: string): Look => (x === "confirm" || x === "check_in" || x === "start" || x === "complete" ? "primary" : x === "cancel" || x === "no_show" ? "danger" : "neutral");

  const hints = Object.entries(a.blocked_reason)
    .filter(([action]) => (audience === "patient" ? ["cancel", "reschedule"].includes(action) : true) && !wanted.includes(action))
    .map(([action, code]) => blockedText(action, code, { audience, phone: site?.contact_phone, cutoffHours: site?.booking.cancel_cutoff_hours, maxReschedules: site?.booking.max_reschedules }))
    .filter((text, i, all): text is string => !!text && all.indexOf(text) === i);

  return (
    <div className={compact ? "flex flex-wrap items-center gap-2" : "space-y-3"}>
      {wanted.map((x) =>
        x === "reschedule" ? (
          <Button key={x} label={label[x]} look={look(x)} icon={ICON[x]} compact={compact} href={`${base}/appointments/${a.reference}/reschedule`} />
        ) : (
          <Button key={x} label={label[x] ?? x} look={look(x)} icon={ICON[x]} busy={busy === x} compact={compact} onClick={() => (["confirm", "check_in"].includes(x) ? void quick(x) : setDialog(x))} />
        ),
      )}
      {error && (
        <p role="alert" className="w-full rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-800">
          {error}
        </p>
      )}
      {!compact && hints.map((text) => (
        <p key={text} className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
          {text}
        </p>
      ))}

      <ConfirmDialog
        open={dialog === "reject"}
        title="Decline this request?"
        confirmLabel="Decline request"
        danger
        onClose={() => setDialog(null)}
        reason={{ label: "Reason for declining", required: true, hint: "The patient may see this reason." }}
        onConfirm={async ({ reason }) => {
          await run("reject", { reason });
          setDialog(null);
        }}
      >
        <p>The time is released and the patient is told the request was declined.</p>
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === "cancel"}
        title={audience === "patient" ? `Cancel this ${pending ? "request" : "appointment"}?` : "Cancel this appointment?"}
        confirmLabel={audience === "patient" ? (pending ? "Cancel request" : "Cancel appointment") : "Cancel appointment"}
        cancelLabel={audience === "patient" ? "Keep appointment" : "Keep it"}
        danger
        onClose={() => setDialog(null)}
        reason={{ label: "Reason", required: audience !== "patient", hint: audience === "patient" ? undefined : "The patient may see this reason." }}
        onConfirm={async ({ reason }) => {
          await run("cancel", reason ? { reason } : {});
          setDialog(null);
        }}
      >
        <p>This time will be released for other patients. Payment status will not change automatically.</p>
        {insideCutoff && <p className="rounded-md bg-amber-50 p-3 font-medium text-amber-950">This is inside the patient cancellation cutoff, so it will be recorded as a staff override.</p>}
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === "start"}
        title="Start this consultation?"
        confirmLabel="Start consultation"
        cancelLabel="Not yet"
        onClose={() => setDialog(null)}
        checkbox="I am ready to start this consultation now."
        onConfirm={async () => {
          await run("start", { readiness_confirmed: true });
          setDialog(null);
        }}
      >
        <p>Attendance is recorded when you start. Only one consultation can run at a time.</p>
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === "complete"}
        title="Mark as completed?"
        confirmLabel="Complete consultation"
        cancelLabel="Not yet"
        onClose={() => setDialog(null)}
        onConfirm={async () => {
          await run("complete");
          setDialog(null);
        }}
      >
        <p>The consultation will be closed.</p>
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === "no_show"}
        title="Mark as no-show?"
        confirmLabel="Mark no-show"
        cancelLabel="Not yet"
        danger
        onClose={() => setDialog(null)}
        reason={{ label: "Note", required: true, hint: "For example: did not join the call, or did not arrive." }}
        onConfirm={async ({ reason }) => {
          await run("no_show", { reason });
          setDialog(null);
        }}
      >
        <p>This can&apos;t be undone.</p>
      </ConfirmDialog>
    </div>
  );
}

/** Approve / decline / withdraw a reschedule request, from the API's allowed_actions. */
export function RescheduleActions({ request: r, onChanged, compact }: { request: RescheduleRequest; onChanged: () => void; compact?: boolean }) {
  const [dialog, setDialog] = useState<"reject" | "withdraw" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: string, body: object = {}) {
    try {
      await post(`/reschedules/${r.id}/${action}`, body);
      onChanged();
    } catch (e) {
      if (e instanceof ApiError && (STALE.has(e.code) || e.code === "SLOT_UNAVAILABLE")) onChanged();
      throw new Error(e instanceof ApiError && e.code === "SLOT_UNAVAILABLE" ? "That time is no longer free. The original appointment is unchanged." : errorText(e));
    }
  }
  async function approve() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await run("approve");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const can = (x: string) => r.allowed_actions.includes(x);

  return (
    <div className={compact ? "flex flex-wrap items-center gap-2" : "space-y-2"}>
      {can("approve") && <Button label="Approve" look="primary" icon="check" busy={busy} compact={compact} onClick={approve} />}
      {can("reject") && <Button label="Decline" look="neutral" icon="x" compact={compact} onClick={() => setDialog("reject")} />}
      {can("withdraw") && <Button label="Withdraw request" look="neutral" icon="x" compact={compact} onClick={() => setDialog("withdraw")} />}
      {error && (
        <p role="alert" className="w-full rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-800">
          {error}
        </p>
      )}
      <ConfirmDialog
        open={dialog === "reject"}
        title="Decline this change?"
        confirmLabel="Decline change"
        danger
        onClose={() => setDialog(null)}
        reason={{ label: "Reason", required: true, hint: "The patient may see this reason." }}
        onConfirm={async ({ reason }) => {
          await run("reject", { reason });
          setDialog(null);
        }}
      >
        <p>The appointment stays at its current time.</p>
      </ConfirmDialog>
      <ConfirmDialog
        open={dialog === "withdraw"}
        title="Withdraw the change request?"
        confirmLabel="Withdraw request"
        cancelLabel="Keep request"
        onClose={() => setDialog(null)}
        onConfirm={async () => {
          await run("withdraw");
          setDialog(null);
        }}
      >
        <p>Your appointment stays confirmed at its current time.</p>
      </ConfirmDialog>
    </div>
  );
}

/** "Requested: Fri 11 Dec, 11:00 am – 11:20 am IST" card for a pending change. */
export function RescheduleSummary({ request, children }: { request: RescheduleRequest; children?: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
      <p className="font-semibold">
        {request.requested_by_me ? "You asked to move this appointment" : "A new time was requested"}
      </p>
      <p className="mt-1">
        Requested: <strong>{dateShort(request.target_starts_at)}, {range(request.target_starts_at, request.target_ends_at)}</strong>
      </p>
      {request.reason && <p className="mt-1">“{request.reason}”</p>}
      <p className="mt-1 text-amber-900">
        The current time stays confirmed until the change is approved. Approval is needed before {dateShort(request.expires_at)}, {time(request.expires_at)}.
      </p>
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}
