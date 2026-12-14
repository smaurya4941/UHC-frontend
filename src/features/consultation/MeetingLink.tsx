"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Field } from "@/components/ui/Field";
import { Spinner } from "@/components/ui/Spinner";
import { useClock, useQuery } from "@/features/appointments/api";
import { time, until } from "@/features/appointments/format";
import type { Appointment } from "@/features/appointments/types";
import { ErrorBlock, SectionCard } from "@/features/appointments/ui";
import { consultationError, fieldMessage, put } from "./api";
import { post } from "@/features/appointments/api";
import type { MeetingLinkView } from "./types";

const PROVIDER: Record<string, string> = { google_meet: "Google Meet", zoom: "Zoom", teams: "Microsoft Teams", other: "Video call" };

/** The link is only ever held in component state for the moment it is shown. It is never logged, stored or put in a URL of ours. */
function useLink(a: Appointment, enabled: boolean) {
  return useQuery<{ data: MeetingLinkView }>(enabled ? `/appointments/${encodeURIComponent(a.reference)}/meeting-link` : null, { pollMs: 60_000 });
}

/** Patient: when the doctor's link opens, with the consent and emergency notice shown before joining. */
export function JoinCard({ appointment: a }: { appointment: Appointment }) {
  const live = a.mode === "online" && (a.status === "confirmed" || a.status === "in_progress");
  const q = useLink(a, live);
  const clock = useClock(30_000);
  const [agreed, setAgreed] = useState(false);
  if (!live) return null;

  const view = q.data?.data;
  const state = view?.state ?? "not_set";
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
          {state === "closed" && <p>The joining time for this consultation has ended. If you could not join, please contact the clinic.</p>}
          {view.reconfirm_needed && state !== "closed" && (
            <p className="rounded-lg bg-amber-50 p-3 font-medium text-amber-950">The appointment time changed. The doctor is asked to confirm the link again, so check this page shortly before you join.</p>
          )}
          {state === "open" && view.url && (
            <>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="font-semibold text-brand-navy">Before you join</p>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  <li>This is a video consultation and is not for emergencies. In an emergency, call 112 or go to the nearest hospital.</li>
                  <li>Join from a quiet, private place with a working camera and microphone.</li>
                  <li>Do not share this link with anyone else.</li>
                </ul>
                <label className="mt-3 flex items-start gap-3">
                  <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 h-5 w-5 accent-[#075da5]" />
                  <span>I understand this and agree to take part in this consultation by video.</span>
                </label>
              </div>
              {agreed ? (
                <a href={view.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-blue px-4 font-semibold text-white hover:bg-brand-blue-dark">
                  <Icon name="video" className="h-4 w-4" /> Join with {PROVIDER[view.provider ?? "other"] ?? "video call"}
                </a>
              ) : (
                <button type="button" disabled className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-slate-200 px-4 font-semibold text-slate-600">
                  <Icon name="video" className="h-4 w-4" /> Tick the box to join
                </button>
              )}
            </>
          )}
        </div>
      )}
    </SectionCard>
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
