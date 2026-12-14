"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { EmailVerificationNotice } from "@/components/account/EmailVerificationNotice";
import { Icon } from "@/components/ui/Icon";
import { Spinner } from "@/components/ui/Spinner";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { AppointmentRows } from "./AppointmentRows";
import { errorText, newKey, post, useClock, useQuery, useSiteInfo } from "./api";
import { dateLong, dateShort, fee, isActive, MODE_PHOTO, modeLabel, range, until, blockedText } from "./format";
import { DateTimePicker } from "./SlotPicker";
import type { Appointment, Slot } from "./types";
import { EmptyState, ErrorBlock, LinkButton, LoadingBlock, ModePill, PageHeading, Pager, SectionCard, StatusPill, Tabs } from "./ui";

const BASE = "/dashboard";
const PER_PAGE = 10;
const OTHER = ["cancelled", "rejected", "expired"];

function useMyAppointments() {
  const upcoming = useQuery<{ data: Appointment[] }>("/appointments?as=patient&scope=upcoming&per_page=100", { pollMs: 60_000 });
  const past = useQuery<{ data: Appointment[] }>("/appointments?as=patient&scope=past&per_page=100");
  const error = upcoming.error ?? past.error;
  const loading = !error && (!upcoming.data || !past.data);
  const all = [...(upcoming.data?.data ?? []), ...(past.data?.data ?? [])];
  return {
    loading,
    error,
    reload: () => {
      upcoming.reload();
      past.reload();
    },
    active: (upcoming.data?.data ?? []).filter((a) => isActive(a.status)).sort((a, b) => a.starts_at.localeCompare(b.starts_at)),
    past: (past.data?.data ?? []).filter((a) => !OTHER.includes(a.status)).sort((a, b) => b.starts_at.localeCompare(a.starts_at)),
    other: all.filter((a) => OTHER.includes(a.status)).sort((a, b) => b.starts_at.localeCompare(a.starts_at)),
  };
}

/** The next appointment as a photo card (same look as the mode cards on the Consult page). */
export function NextAppointment({ appointment: a }: { appointment: Appointment }) {
  const clock = useClock(60_000);
  const photo = MODE_PHOTO[a.mode];
  return (
    <section aria-label="Next appointment" className="grid overflow-hidden rounded-lg bg-white ring-1 ring-slate-200/70 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="relative h-44 md:h-auto md:min-h-56">
        <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 768px) 360px, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-col justify-center gap-3 p-6">
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill status={a.status} />
          <ModePill mode={a.mode} />
        </div>
        <p className="text-sm text-slate-600">Your next appointment{clock !== null && new Date(a.starts_at).getTime() > clock ? ` · in ${until(a.starts_at, clock)}` : ""}</p>
        <h2 className="text-2xl font-bold text-brand-navy">{a.doctor.name}</h2>
        <p className="text-brand-navy">
          <strong>{dateLong(a.starts_at)}</strong>
          <br />
          {range(a.starts_at, a.ends_at)} · {fee(a.fee_minor)}
        </p>
        {a.status === "pending_confirmation" && <p className="text-sm text-amber-900">Waiting for the clinic to confirm.</p>}
        <div className="mt-1">
          <LinkButton href={`${BASE}/appointments/${a.reference}`} icon="arrowRight">View appointment</LinkButton>
        </div>
      </div>
    </section>
  );
}

export function PatientOverview() {
  const { user } = useAuth();
  const mine = useMyAppointments();
  const next = mine.active[0];
  return (
    <div className="space-y-6">
      <EmailVerificationNotice />
      <PageHeading title={`Hello, ${user?.name.split(" ")[0] ?? "there"}`} subtitle="Your appointments and care in one place." action={<LinkButton href="/doctors" icon="search">Find a doctor</LinkButton>} />
      {mine.error ? (
        <ErrorBlock message={errorText(mine.error, "Your appointments could not be loaded.")} onRetry={mine.reload} />
      ) : mine.loading ? (
        <LoadingBlock label="Loading your appointments…" />
      ) : next ? (
        <NextAppointment appointment={next} />
      ) : (
        <EmptyState image="/home/hero-consultation.webp" alt="A doctor talking with a patient" title="No upcoming appointments" action={<LinkButton href="/doctors" icon="search">Find a doctor</LinkButton>}>
          Pick a doctor, choose a time that suits you, and send a request. The clinic confirms it.
        </EmptyState>
      )}
      {mine.active.length > 1 && (
        <SectionCard title="Also coming up" action={<Link href={`${BASE}/appointments`} className="text-sm font-semibold text-brand-blue hover:underline">All appointments</Link>}>
          <ul className="divide-y divide-slate-100">
            {mine.active.slice(1, 4).map((a) => (
              <li key={a.reference}>
                <Link href={`${BASE}/appointments/${a.reference}`} className="flex min-h-14 flex-wrap items-center justify-between gap-2 py-2 hover:text-brand-blue">
                  <span>
                    <strong className="block text-brand-navy">{a.doctor.name}</strong>
                    <span className="text-sm text-slate-600">{dateShort(a.starts_at)}, {range(a.starts_at, a.ends_at).replace(" IST", "")}</span>
                  </span>
                  <StatusPill status={a.status} />
                </Link>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}
    </div>
  );
}

const TABS = [
  { key: "upcoming", label: "Upcoming" },
  { key: "past", label: "Past" },
  { key: "other", label: "Cancelled and other" },
] as const;
type Tab = (typeof TABS)[number]["key"];

const EMPTY: Record<Tab, string> = {
  upcoming: "No upcoming appointments.",
  past: "Completed consultations will appear here.",
  other: "Cancelled, declined and expired requests will appear here.",
};

export function PatientAppointmentsPage() {
  const mine = useMyAppointments();
  const [tab, setTab] = useState<Tab>("upcoming");
  const [page, setPage] = useState(1);
  const lists = { upcoming: mine.active, past: mine.past, other: mine.other };
  const rows = lists[tab];
  const shown = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <>
      <PageHeading title="My appointments" subtitle="All times are in India Standard Time (IST)." action={<LinkButton href="/doctors" icon="plus">Book appointment</LinkButton>} />
      <Tabs
        label="Appointment groups"
        value={tab}
        onChange={(next) => {
          setTab(next);
          setPage(1);
        }}
        tabs={TABS.map((t) => ({ key: t.key, label: t.label, count: mine.loading ? undefined : lists[t.key].length }))}
      />
      <div role="tabpanel" className="mt-6">
        {mine.error ? (
          <ErrorBlock message={errorText(mine.error, "Your appointments could not be loaded.")} onRetry={mine.reload} />
        ) : mine.loading ? (
          <LoadingBlock label="Loading your appointments…" />
        ) : rows.length === 0 ? (
          <EmptyState image="/home/clinic-lobby.webp" alt="The UHC clinic lobby" title={EMPTY[tab]} action={tab === "upcoming" ? <LinkButton href="/doctors" icon="search">Find a doctor</LinkButton> : undefined} />
        ) : (
          <>
            <AppointmentRows rows={shown} audience="patient" base={BASE} onChanged={mine.reload} />
            <Pager page={page} perPage={PER_PAGE} total={rows.length} onPage={setPage} />
          </>
        )}
      </div>
    </>
  );
}

/** UI-PAT-004: ask for a new time with the same doctor and mode. The new time is not held until approved. */
export function RescheduleRequestPage({ reference }: { reference: string }) {
  const router = useRouter();
  const site = useSiteInfo();
  const query = useQuery<{ data: Appointment }>(`/appointments/${encodeURIComponent(reference)}`);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [reason, setReason] = useState("");
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0);
  const key = useRef(newKey());

  if (query.error) return <ErrorBlock message={errorText(query.error, "The appointment could not be loaded.")} onRetry={query.reload} />;
  if (!query.data) return <LoadingBlock label="Loading appointment…" />;
  const a = query.data.data;
  const blockedCode = a.blocked_reason.reschedule;

  if (!a.allowed_actions.includes("reschedule")) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <Link href={`${BASE}/appointments/${a.reference}`} className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-brand-blue">
          <Icon name="arrowLeft" className="h-4 w-4" /> Back to appointment
        </Link>
        <SectionCard title="A new time can't be requested">
          <p className="text-slate-700">
            {(blockedCode && blockedText("reschedule", blockedCode, { audience: "patient", phone: site?.contact_phone, cutoffHours: site?.booking.cancel_cutoff_hours, maxReschedules: site?.booking.max_reschedules })) ||
              (blockedCode === "RESCHEDULE_PENDING" ? "A change request is already waiting for approval." : "This appointment can't be moved right now.")}
          </p>
        </SectionCard>
      </div>
    );
  }

  async function send() {
    if (!slot || sending) return;
    setSending(true);
    setProblem(null);
    try {
      await post(`/appointments/${a.reference}/reschedules`, { target_starts_at: slot.start, ...(reason.trim() ? { reason: reason.trim() } : {}) }, key.current);
      router.push(`${BASE}/appointments/${a.reference}`);
    } catch (error) {
      if (error instanceof ApiError && error.code === "SLOT_UNAVAILABLE") {
        setProblem("That time was just taken. Pick another.");
        setSlot(null);
        setRefresh((n) => n + 1);
      } else setProblem(errorText(error));
      setSending(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href={`${BASE}/appointments/${a.reference}`} className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-brand-blue">
        <Icon name="arrowLeft" className="h-4 w-4" /> Back to appointment
      </Link>
      <PageHeading title="Request a new time" subtitle={`Same doctor and mode: ${a.doctor.name}, ${modeLabel(a.mode)}.`} />
      <SectionCard>
        <p className="text-sm text-slate-600">Current appointment</p>
        <p className="mt-1 font-semibold text-brand-navy">{dateLong(a.starts_at)} · {range(a.starts_at, a.ends_at)}</p>
      </SectionCard>
      <SectionCard title="Choose a new time">
        <DateTimePicker slug={a.doctor.slug} mode={a.mode} selected={slot?.start ?? null} onSelect={setSlot} refreshKey={refresh} />
      </SectionCard>
      {problem && <p role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-amber-950">{problem}</p>}
      {slot && (
        <SectionCard title="Review">
          <p className="text-slate-800">
            Current: <strong>{dateShort(a.starts_at)}, {range(a.starts_at, a.ends_at).replace(" IST", "")}</strong>
            <br />
            Requested: <strong>{dateShort(slot.start)}, {range(slot.start, slot.end)}</strong>
          </p>
          <p className="mt-3 rounded-lg bg-surface p-3 text-sm text-slate-700">Your current time stays confirmed until the clinic approves the change. The new time is not held for you.</p>
          <label htmlFor="why" className="mt-4 block text-sm font-semibold text-brand-navy">Reason <span className="font-normal text-slate-500">(optional)</span></label>
          <textarea id="why" rows={2} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} className="mt-1 block w-full rounded-md border border-slate-400 px-3 py-2 text-base text-brand-navy focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/30" />
          <button type="button" onClick={send} disabled={sending} className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-brand-blue px-8 font-semibold text-white hover:bg-brand-blue-dark disabled:opacity-70">
            {sending ? <><Spinner className="h-4 w-4" /> Sending…</> : "Send request"}
          </button>
        </SectionCard>
      )}
    </div>
  );
}
