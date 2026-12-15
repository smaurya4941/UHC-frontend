"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Field } from "@/components/ui/Field";
import { Spinner } from "@/components/ui/Spinner";
import { useClock, useQuery } from "@/features/appointments/api";
import { range, time, until } from "@/features/appointments/format";
import type { Appointment } from "@/features/appointments/types";
import { ErrorBlock, SectionCard } from "@/features/appointments/ui";
import { consultationError, fieldMessage, put } from "./api";
import { post } from "@/features/appointments/api";
import type { LinkState, MeetingLinkView } from "./types";

const PROVIDER: Record<string, string> = { google_meet: "Google Meet", zoom: "Zoom", teams: "Microsoft Teams", other: "Video call" };

/** The link is only ever held in component state for the moment it is shown. It is never logged, stored or put in a URL of ours. */
function useLink(a: Appointment, enabled: boolean) {
  return useQuery<{ data: MeetingLinkView }>(enabled ? `/appointments/${encodeURIComponent(a.reference)}/meeting-link` : null, { pollMs: 60_000 });
}

/** Patient's join state for one appointment (null while not applicable). Shared by the detail card, the overview card and the join page. */
export function useJoinState(a: Appointment | undefined) {
  const live = !!a && a.mode === "online" && (a.status === "confirmed" || a.status === "in_progress");
  const q = useQuery<{ data: MeetingLinkView }>(live ? `/appointments/${encodeURIComponent(a.reference)}/meeting-link` : null, { pollMs: 60_000 });
  return { live, query: q, view: q.data?.data, state: (q.data?.data.state ?? "not_set") as LinkState };
}

/**
 * Patient: when the doctor's link opens. Inside the window the card only links to the join page (UI-PAT-005),
 * so the meeting URL is never part of this screen.
 */
export function JoinCard({ appointment: a }: { appointment: Appointment }) {
  const { live, query: q, view, state } = useJoinState(a);
  const clock = useClock(30_000);
  if (!live) return null;

  return (
    <SectionCard title="Join your video consultation">
      {q.error ? (
        <ErrorBlock message={consultationError(q.error)} onRetry={q.reload} />
      ) : !view ? (
        <p className="text-sm text-slate-600">Checking the video link…</p>
      ) : (
        <div className="space-y-4 text-sm text-slate-700">
          {state === "not_set" && <p>The doctor has not added the video link yet. You will get a notification here when it is ready.</p>}
          {state === "not_open" && view.opens_at && (
            <p>
              The link opens at <strong className="text-brand-navy">{time(view.opens_at)} IST</strong>
              {clock !== null ? ` (in ${until(view.opens_at, clock)})` : ""}. This page updates by itself.
            </p>
          )}
          {state === "closed" && <p>Online access has closed. If you could not join, please contact the clinic.</p>}
          {view.reconfirm_needed && state !== "closed" && (
            <p className="rounded-lg bg-amber-50 p-3 font-medium text-amber-950">The appointment time changed. The doctor is asked to confirm the link again, so check this page shortly before you join.</p>
          )}
          {state === "open" && view.set && (
            <Link href={`/dashboard/appointments/${a.reference}/join`} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-blue px-4 font-semibold text-white hover:bg-brand-blue-dark">
              <Icon name="video" className="h-4 w-4" /> Join consultation
            </Link>
          )}
        </div>
      )}
    </SectionCard>
  );
}

/**
 * UI-PAT-005 join interstitial: consent, the emergency notice and tips, then "Open consultation" in a new tab.
 * The URL is used only as the button's href; it is never printed. Outside the window the page says access is not open.
 */
export function JoinPage({ reference }: { reference: string }) {
  const appointment = useQuery<{ data: Appointment }>(`/appointments/${encodeURIComponent(reference)}`);
  const a = appointment.data?.data;
  const { live, query: q, view, state } = useJoinState(a);
  const [agreed, setAgreed] = useState(false);
  const back = `/dashboard/appointments/${encodeURIComponent(reference)}`;

  const error = appointment.error ?? q.error;
  const waiting = !error && (!a || (live && !view));
  const open = live && state === "open" && !!view?.url;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href={back} className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-slate-600 hover:text-brand-blue">
        <Icon name="arrowLeft" className="h-4 w-4" /> Back to appointment
      </Link>
      {error ? (
        <ErrorBlock message={consultationError(error)} onRetry={() => (appointment.error ? appointment.reload() : q.reload())} />
      ) : waiting ? (
        <p className="text-slate-600">Checking your consultation…</p>
      ) : !open ? (
        <SectionCard title="Online access is not open">
          <p className="text-slate-700">
            {state === "not_open" && view?.opens_at
              ? `You can join from ${time(view.opens_at)} IST.`
              : state === "not_set" && live
                ? "The doctor has not added the video link yet. You will get a notification when it is ready."
                : "Online access for this appointment has closed or is not available."}
          </p>
          <Link href={back} className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-4 font-semibold text-brand-navy hover:border-brand-blue">
            Back to appointment
          </Link>
        </SectionCard>
      ) : (
        <section className="rounded-lg bg-white p-6 ring-1 ring-slate-200/70 md:p-8">
          <p className="text-sm font-semibold text-brand-blue">{a ? `${a.doctor.name} · ${range(a.starts_at, a.ends_at)}` : ""}</p>
          <h1 className="mt-1 text-2xl font-bold text-brand-navy md:text-3xl">Before you join</h1>
          <p role="note" className="mt-4 flex gap-3 rounded-lg border border-red-200 bg-red-50 p-4 font-semibold text-red-900">
            <Icon name="alert" className="mt-0.5 h-5 w-5 shrink-0" /> This is not for emergencies. In an emergency, call 112 or go to the nearest hospital.
          </p>
          <div className="mt-5 space-y-2 text-sm text-slate-700">
            <p className="font-semibold text-brand-navy">Consent to a video consultation</p>
            <p>
              You are about to leave UHC and open the video call your doctor set up with {PROVIDER[view?.provider ?? "other"] ?? "a video provider"}. The doctor will
              assess you by video, which has limits compared with an in-person visit. The doctor may ask you to visit the clinic if needed.
            </p>
          </div>
          <ul className="mt-5 grid gap-3 text-sm text-slate-700 sm:grid-cols-3">
            {[
              ["Quiet, private place", "Sit somewhere you can talk freely."],
              ["Camera and microphone", "Allow access when your browser asks."],
              ["Keep the link private", "Do not share it with anyone."],
            ].map(([title, text]) => (
              <li key={title} className="rounded-lg bg-surface p-3">
                <strong className="block text-brand-navy">{title}</strong>
                {text}
              </li>
            ))}
          </ul>
          <label className="mt-6 flex items-start gap-3 text-sm text-slate-800">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 h-5 w-5 accent-[#075da5]" />
            <span>I understand this and agree to take part in this consultation by video.</span>
          </label>
          {agreed ? (
            <a href={view?.url ?? undefined} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-blue px-4 font-semibold text-white hover:bg-brand-blue-dark">
              <Icon name="video" className="h-4 w-4" /> Open consultation
            </a>
          ) : (
            <button type="button" disabled className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-slate-200 px-4 font-semibold text-slate-600">
              <Icon name="video" className="h-4 w-4" /> Tick the box to continue
            </button>
          )}
          <p className="mt-3 text-center text-xs text-slate-500">The call opens in a new tab. Keep this tab open to come back to UHC.</p>
        </section>
      )}
    </div>
  );
}

/** Doctor: add, confirm, replace and extend the link. */
export function MeetingLinkPanel({ appointment: a, onChanged }: { appointment: Appointment; onChanged: () => void }) {
  const live = a.mode === "online" && (a.status === "confirmed" || a.status === "in_progress");
  const q = useLink(a, live);
  const clock = useClock(30_000);
  const [url, setUrl] = useState("");
  const [minutes, setMinutes] = useState("15");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [done, setDone] = useState<string | null>(null);
  if (!live) return null;

  const view = q.data?.data;
  const can = (action: string) => a.allowed_actions.includes(action);
  const soon = clock !== null && new Date(a.starts_at).getTime() - clock < 30 * 60_000;

  async function save(value: string, label: string) {
    setBusy(label);
    setError(null);
    setDone(null);
    try {
      await put(`/appointments/${encodeURIComponent(a.reference)}/meeting-link`, { url: value });
      setUrl("");
      setDone(label === "confirm" ? "Link confirmed." : "Link saved. The patient is told it is ready.");
      q.reload();
      onChanged();
    } catch (e) {
      setError(e);
    } finally {
      setBusy(null);
    }
  }
  async function extend() {
    const value = Number(minutes);
    if (!Number.isInteger(value) || value < 1 || value > 60) {
      setError(new Error("Enter 1 to 60 minutes."));
      return;
    }
    setBusy("extend");
    setError(null);
    setDone(null);
    try {
      await post(`/appointments/${encodeURIComponent(a.reference)}/meeting-link/extend`, { minutes: value });
      setDone(`The patient can join for ${value} more minutes after the usual closing time.`);
      q.reload();
    } catch (e) {
      setError(e);
    } finally {
      setBusy(null);
    }
  }

  return (
    <SectionCard title="Video link">
      {q.error ? (
        <ErrorBlock message={consultationError(q.error)} onRetry={q.reload} />
      ) : !view ? (
        <p className="text-sm text-slate-600">Loading…</p>
      ) : (
        <div className="space-y-4 text-sm text-slate-700">
          {!view.set && (
            <p role="status" className={`rounded-lg p-3 font-medium ${soon ? "bg-red-50 text-red-900" : "bg-amber-50 text-amber-950"}`}>
              {soon ? "This appointment starts soon and has no video link. Add it now." : "Add the video link before the appointment. The patient sees it from 15 minutes before the start."}
            </p>
          )}
          {view.set && view.url && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 p-3">
              <span>
                <strong className="text-brand-navy">{PROVIDER[view.provider ?? "other"] ?? "Video call"}</strong> link is set
                {view.closes_at ? ` · patient can join until ${time(view.closes_at)} IST` : ""}
              </span>
              <a href={view.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 font-semibold text-brand-navy hover:border-brand-blue">
                <Icon name="video" className="h-4 w-4" /> Open my link
              </a>
            </div>
          )}
          {view.reconfirm_needed && view.url && (
            <div className="rounded-lg bg-amber-50 p-3 text-amber-950">
              <p className="font-medium">The appointment time changed. Please confirm the link is still right.</p>
              <button type="button" disabled={busy !== null} onClick={() => void save(view.url as string, "confirm")} className="mt-2 inline-flex min-h-9 items-center gap-2 rounded-md bg-brand-blue px-3 font-semibold text-white hover:bg-brand-blue-dark disabled:opacity-60">
                {busy === "confirm" && <Spinner className="h-4 w-4" />} Link is correct
              </button>
            </div>
          )}

          {can("set_meeting_link") && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void save(url, "save");
              }}
              className="space-y-3"
              noValidate
            >
              <Field
                label={view.set ? "Replace the link" : "Meeting link"}
                type="url"
                inputMode="url"
                autoComplete="off"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://meet.google.com/…"
                hint="Paste a link from Google Meet, Zoom or Microsoft Teams. It must start with https://."
                error={fieldMessage(error, "url")}
              />
              <button type="submit" disabled={busy !== null || url.trim() === ""} className="inline-flex min-h-11 items-center gap-2 rounded-md bg-brand-blue px-5 font-semibold text-white hover:bg-brand-blue-dark disabled:opacity-60">
                {busy === "save" && <Spinner className="h-4 w-4" />} Save link
              </button>
            </form>
          )}

          {can("extend_meeting_link") && (
            <div className="flex flex-wrap items-end gap-3 border-t border-slate-100 pt-4">
              <Field label="Keep the link open longer (minutes)" type="number" min={1} max={60} value={minutes} onChange={(e) => setMinutes(e.target.value)} className="w-40" />
              <button type="button" onClick={() => void extend()} disabled={busy !== null} className="inline-flex min-h-11 items-center gap-2 rounded-md border border-slate-300 bg-white px-4 font-semibold text-brand-navy hover:border-brand-blue disabled:opacity-60">
                {busy === "extend" && <Spinner className="h-4 w-4" />} Extend
              </button>
            </div>
          )}

          {done && <p role="status" className="rounded-md bg-emerald-50 px-3 py-2 font-medium text-emerald-900">{done}</p>}
          {error != null && !fieldMessage(error, "url") && (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 font-medium text-red-800">
              {consultationError(error)}
            </p>
          )}
        </div>
      )}
    </SectionCard>
  );
}
