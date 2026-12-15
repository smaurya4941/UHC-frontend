"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { DoctorAvatar } from "@/components/premium/Avatar";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Spinner } from "@/components/ui/Spinner";
import { dateShort, PAYMENT, showsPayment, STATUS, time, type Tone } from "./format";
import type { Appointment, AppointmentStatus, HistoryEvent, Mode } from "./types";

const TONE: Record<Tone, string> = {
  green: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  amber: "bg-amber-50 text-amber-900 ring-amber-200",
  blue: "bg-sky-50 text-blue-800 ring-sky-200",
  teal: "bg-teal-50 text-teal-800 ring-teal-200",
  slate: "bg-slate-100 text-slate-700 ring-slate-200",
  red: "bg-rose-50 text-rose-800 ring-rose-200",
};

export function Pill({ tone = "slate", icon, children }: { tone?: Tone; icon?: IconName; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${TONE[tone]}`}>
      {icon && <Icon name={icon} className="h-3.5 w-3.5" strokeWidth={2.2} />}
      {children}
    </span>
  );
}

export function StatusPill({ status }: { status: AppointmentStatus }) {
  const { label, tone } = STATUS[status];
  return <Pill tone={tone}>{label}</Pill>;
}

/** Payment state of an appointment, or nothing when it adds no information. */
export function PaymentPill({ appointment: a }: { appointment: Pick<Appointment, "status" | "payment_status"> }) {
  if (!showsPayment(a.status, a.payment_status)) return null;
  const { label, tone } = PAYMENT[a.payment_status];
  return (
    <Pill tone={tone} icon="rupee">
      {label}
    </Pill>
  );
}

/** Online appointment that is confirmed but has no video link yet (doctor and reception need to know). */
export function MissingLinkPill({ appointment: a }: { appointment: Pick<Appointment, "status" | "mode" | "meeting_link"> }) {
  if (a.mode !== "online" || !a.meeting_link || a.meeting_link.set || (a.status !== "confirmed" && a.status !== "in_progress")) return null;
  return (
    <Pill tone="amber" icon="video">
      No video link
    </Pill>
  );
}

/** In-clinic attendance for doctor and staff lists (UI-DOC-001 queue): "Checked in 9:52 am" or "Not checked in". */
export function AttendancePill({ appointment: a }: { appointment: Pick<Appointment, "status" | "mode" | "checked_in_at"> }) {
  if (a.mode !== "in_clinic" || (a.status !== "confirmed" && a.status !== "in_progress")) return null;
  return a.checked_in_at ? (
    <Pill tone="teal" icon="check">
      Checked in {time(a.checked_in_at)}
    </Pill>
  ) : (
    <Pill tone="slate">Not checked in</Pill>
  );
}

export function ModePill({ mode }: { mode: Mode }) {
  return mode === "online" ? (
    <Pill tone="teal" icon="video">
      Online
    </Pill>
  ) : (
    <Pill tone="blue" icon="building">
      In-clinic
    </Pill>
  );
}

/** Native <dialog>: focus is trapped, Escape closes it, and the page behind is inert. */
export function Dialog({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg bg-white p-0 text-slate-800 shadow-lift backdrop:bg-slate-900/50"
    >
      {open && (
        <div className="p-6">
          <h2 id={titleId} className="text-xl font-bold text-brand-navy">
            {title}
          </h2>
          {children}
        </div>
      )}
    </dialog>
  );
}

type DialogProps = {
  open: boolean;
  title: string;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  onClose: () => void;
  /** Throw to keep the dialog open and show the message. */
  onConfirm: (input: { reason: string; checked: boolean }) => Promise<void>;
  children?: ReactNode;
  /** Ask for a reason. `required` blocks an empty reason (client hint; the API enforces it too). */
  reason?: { label: string; required: boolean; hint?: string };
  /** An "I confirm …" checkbox that must be ticked. */
  checkbox?: string;
};

/** Confirmation with an optional reason and checkbox. Used for cancel, decline, start, no-show, complete. */
export function ConfirmDialog({ open, title, confirmLabel, cancelLabel = "Keep it as it is", danger, onClose, onConfirm, children, reason, checkbox }: DialogProps) {
  const [text, setText] = useState("");
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fieldId = useId();

  async function submit() {
    if (busy) return;
    if (reason?.required && !text.trim()) return setError("Please give a reason.");
    if (checkbox && !checked) return setError("Please tick the box to continue.");
    setBusy(true);
    setError(null);
    try {
      await onConfirm({ reason: text.trim(), checked });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setBusy(false);
      return;
    }
    setBusy(false);
    setText("");
    setChecked(false);
  }

  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <div className="mt-2 space-y-4 text-sm text-slate-600">
        {children}
        {reason && (
          <div>
            <label htmlFor={fieldId} className="block font-semibold text-brand-navy">
              {reason.label}
              {!reason.required && <span className="font-normal text-slate-500"> (optional)</span>}
            </label>
            <textarea
              id={fieldId}
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={500}
              rows={3}
              className="mt-1 block w-full rounded-md border border-slate-400 px-3 py-2 text-base text-brand-navy focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/30"
            />
            {reason.hint && <p className="mt-1 text-xs text-slate-500">{reason.hint}</p>}
          </div>
        )}
        {checkbox && (
          <label className="flex items-start gap-3 rounded-md border border-slate-300 p-3">
            <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="mt-0.5 h-5 w-5 accent-[#075da5]" />
            <span>{checkbox}</span>
          </label>
        )}
        {error && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 font-medium text-red-800">
            {error}
          </p>
        )}
      </div>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} disabled={busy} className="min-h-11 rounded-md px-5 font-semibold text-brand-navy hover:bg-slate-100">
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={busy}
          className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-5 font-semibold text-white disabled:opacity-60 ${danger ? "bg-red-700 hover:bg-red-800" : "bg-brand-blue hover:bg-brand-blue-dark"}`}
        >
          {busy && <Spinner className="h-4 w-4" />}
          {confirmLabel}
        </button>
      </div>
    </Dialog>
  );
}

export function CopyReference({ reference }: { reference: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="font-mono text-sm font-semibold tracking-wide text-brand-navy">{reference}</span>
      <button
        type="button"
        onClick={() => {
          void navigator.clipboard?.writeText(reference);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
        }}
        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-brand-blue"
        aria-label={copied ? "Reference copied" : "Copy reference"}
      >
        <Icon name={copied ? "check" : "copy"} className="h-4 w-4" />
      </button>
    </span>
  );
}

/** Empty list with a photo, the same way the public pages use photos instead of bare icons. */
export function EmptyState({ image, alt, title, children, action }: { image: string; alt: string; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="grid overflow-hidden rounded-lg bg-white ring-1 ring-slate-200/70 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="relative h-40 sm:h-auto sm:min-h-44">
        <Image src={image} alt={alt} fill sizes="(min-width: 640px) 280px, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-col justify-center gap-2 p-6">
        <p className="text-lg font-bold text-brand-navy">{title}</p>
        {children && <div className="text-sm text-slate-600">{children}</div>}
        {action && <div className="mt-2">{action}</div>}
      </div>
    </div>
  );
}

export function Tabs<T extends string>({ label, value, onChange, tabs }: { label: string; value: T; onChange: (value: T) => void; tabs: { key: T; label: string; count?: number }[] }) {
  return (
    <div role="tablist" aria-label={label} className="flex max-w-full flex-wrap gap-1 rounded-lg bg-white p-1 ring-1 ring-slate-200/70">
      {tabs.map((tab) => {
        const on = tab.key === value;
        return (
          <button
            key={tab.key}
            role="tab"
            type="button"
            aria-selected={on}
            onClick={() => onChange(tab.key)}
            className={`flex min-h-10 items-center gap-2 rounded-md px-4 text-sm font-semibold transition-colors ${on ? "bg-brand-navy text-white" : "text-slate-600 hover:text-brand-navy"}`}
          >
            {tab.label}
            {tab.count !== undefined && <span className={`rounded-full px-1.5 text-xs ${on ? "bg-white/20" : "bg-slate-100"}`}>{tab.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function Pager({ page, perPage, total, onPage }: { page: number; perPage: number; total: number; onPage: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / perPage));
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-4 flex items-center justify-between gap-3 text-sm">
      <p className="text-slate-600">
        Page {page} of {pages} · {total} in total
      </p>
      <div className="flex gap-2">
        <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} className="min-h-10 rounded-md border border-slate-300 bg-white px-4 font-semibold text-brand-navy disabled:opacity-50">
          Previous
        </button>
        <button type="button" disabled={page >= pages} onClick={() => onPage(page + 1)} className="min-h-10 rounded-md border border-slate-300 bg-white px-4 font-semibold text-brand-navy disabled:opacity-50">
          Next
        </button>
      </div>
    </nav>
  );
}

export function SectionCard({ title, children, action }: { title?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="rounded-lg bg-white p-5 ring-1 ring-slate-200/70 md:p-6">
      {(title || action) && (
        <header className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-lg font-bold text-brand-navy">{title}</h2>}
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function LoadingBlock({ label = "Loading…" }: { label?: string }) {
  return (
    <div role="status" className="flex min-h-40 items-center justify-center gap-3 rounded-lg bg-white text-slate-600 ring-1 ring-slate-200/70">
      <Spinner />
      <span>{label}</span>
    </div>
  );
}

export function ErrorBlock({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-900">
      <p>{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="min-h-10 rounded-md border border-red-300 bg-white px-4 font-semibold">
          Try again
        </button>
      )}
    </div>
  );
}

export function PageHeading({ title, subtitle, action }: { title: string; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[1.75rem] leading-tight font-bold text-brand-navy md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-slate-600">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function LinkButton({ href, children, variant = "primary", icon }: { href: string; children: ReactNode; variant?: "primary" | "secondary"; icon?: IconName }) {
  const look = variant === "primary" ? "bg-brand-blue text-white hover:bg-brand-blue-dark" : "border border-slate-300 bg-white text-brand-navy hover:border-brand-blue";
  return (
    <Link href={href} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold ${look}`}>
      {icon && <Icon name={icon} className="h-4 w-4" />}
      {children}
    </Link>
  );
}

const EVENT_TEXT: Record<string, { title: string; icon: IconName; dot: string }> = {
  created: { title: "Request sent", icon: "file", dot: "bg-sky-500" },
  confirmed: { title: "Confirmed", icon: "check", dot: "bg-emerald-500" },
  rejected: { title: "Declined", icon: "x", dot: "bg-slate-500" },
  cancelled: { title: "Cancelled", icon: "x", dot: "bg-rose-500" },
  expired: { title: "Request expired", icon: "clock", dot: "bg-slate-400" },
  no_show: { title: "Marked as no-show", icon: "alert", dot: "bg-rose-500" },
  checked_in: { title: "Checked in", icon: "check", dot: "bg-teal-500" },
  started: { title: "Consultation started", icon: "stethoscope", dot: "bg-brand-teal-dark" },
  completed: { title: "Consultation completed", icon: "check", dot: "bg-blue-600" },
  reschedule_requested: { title: "New time requested", icon: "calendar", dot: "bg-amber-500" },
  rescheduled: { title: "Moved to a new time", icon: "calendar", dot: "bg-emerald-500" },
  reschedule_rejected: { title: "New time declined", icon: "x", dot: "bg-slate-500" },
  reschedule_withdrawn: { title: "Time change withdrawn", icon: "x", dot: "bg-slate-400" },
};

/** Activity log. Patients see roles ("You", "Clinic", doctor); staff also see names (D03-18). */
export function Timeline({ events, viewer, doctorName }: { events: HistoryEvent[]; viewer: "patient" | "doctor" | "staff"; doctorName: string }) {
  const who = (e: HistoryEvent) => {
    if (e.actor === "system") return "UHC (automatic)";
    if (e.actor === "patient") return viewer === "patient" ? "You" : "Patient";
    if (e.actor === "doctor") return viewer === "doctor" ? "You" : doctorName;
    return viewer === "staff" && e.actor_name ? `${e.actor_name} (clinic)` : "Clinic";
  };
  return (
    <ol className="relative space-y-5 border-l-2 border-slate-100 pl-6">
      {events.map((e, i) => {
        const meta = EVENT_TEXT[e.event] ?? { title: e.event.replaceAll("_", " "), icon: "info" as IconName, dot: "bg-slate-400" };
        return (
          <li key={`${e.event}-${e.at}-${i}`} className="relative">
            <span className={`absolute top-0.5 -left-[2.1rem] flex h-7 w-7 items-center justify-center rounded-full text-white ring-4 ring-white ${meta.dot}`}>
              <Icon name={meta.icon} className="h-3.5 w-3.5" strokeWidth={2.5} />
            </span>
            <p className="font-semibold text-brand-navy">{meta.title}</p>
            <p className="text-sm text-slate-600">
              {who(e)} · {dateShort(e.at)}, {time(e.at)}
              {e.new_starts_at && e.event !== "created" ? ` · ${dateShort(e.new_starts_at)}, ${time(e.new_starts_at)}` : ""}
            </p>
            {e.reason && <p className="mt-1 text-sm text-slate-600">“{e.reason}”</p>}
          </li>
        );
      })}
    </ol>
  );
}

/** Doctor photo from the public API, falling back to initials when the profile is no longer public. */
export function DoctorPhoto({ slug, name, size = "md" }: { slug: string; name: string; size?: "sm" | "md" | "lg" | "xl" }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <DoctorAvatar name={name} photo={null} size={size} />;
  const px = { sm: 36, md: 48, lg: 64, xl: 96 }[size];
  return (
    <Image
      src={`/api/v1/doctors/${encodeURIComponent(slug)}/photo`}
      alt=""
      width={px}
      height={px}
      unoptimized
      onError={() => setFailed(true)}
      className="shrink-0 rounded-full object-cover"
      style={{ width: px, height: px }}
    />
  );
}

/** Initials avatar for patients (they have no public photo). */
export function PersonAvatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" | "xl" }) {
  return <DoctorAvatar name={name} photo={null} size={size} />;
}
