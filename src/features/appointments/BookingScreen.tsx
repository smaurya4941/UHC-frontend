"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { EmailVerificationNotice } from "@/components/account/EmailVerificationNotice";
import { DoctorAvatar } from "@/components/premium/Avatar";
import { Container } from "@/components/premium/Section";
import { Icon } from "@/components/ui/Icon";
import { Spinner } from "@/components/ui/Spinner";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { can } from "@/lib/roles";
import { errorText, newKey, post, useClock, useQuery } from "./api";
import { dateLong, dateShort, fee, MODE_PHOTO, modeLabel, range, time, ymd } from "./format";
import type { Appointment, BookableDoctor, BookingPolicy, Mode } from "./types";
import { CopyReference, ErrorBlock, Pill } from "./ui";

const REASON_MAX = 1000;
const STEPS = ["Mode", "Date & time", "Review", "Requested"];

type Problem = { kind: "slot" | "overlap" | "fee" | "terms" | "other"; text: string };

function Stepper({ current }: { current: number }) {
  return (
    <ol className="flex items-center gap-2" aria-label={`Step ${current + 1} of ${STEPS.length}`}>
      {STEPS.map((label, i) => {
        const done = i < current;
        const on = i === current;
        return (
          <li key={label} className="flex flex-1 items-center gap-2" aria-current={on ? "step" : undefined}>
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${done ? "bg-emerald-600 text-white" : on ? "bg-brand-blue text-white" : "bg-slate-100 text-slate-500"}`}>
              {done ? <Icon name="check" className="h-4 w-4" strokeWidth={3} /> : i + 1}
            </span>
            <span className={`hidden text-sm font-semibold sm:block ${on ? "text-brand-navy" : "text-slate-500"}`}>{label}</span>
            {i < STEPS.length - 1 && <span className={`h-0.5 flex-1 rounded-full ${done ? "bg-emerald-500" : "bg-slate-200"}`} />}
          </li>
        );
      })}
    </ol>
  );
}

function Notice({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-xl rounded-lg bg-white p-7 ring-1 ring-slate-200/70">
      <h1 className="text-2xl font-bold text-brand-navy">{title}</h1>
      <div className="mt-3 space-y-3 text-slate-700">{children}</div>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Review and send a booking request: UI-PUB-005, and the result UI-PUB-006. */
export function BookingScreen({ slug }: { slug: string }) {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { user, status } = useAuth();
  const clock = useClock(30_000);
  const doctorQuery = useQuery<{ data: BookableDoctor }>(`/doctors/${encodeURIComponent(slug)}`);
  const siteQuery = useQuery<{ data: { booking: BookingPolicy; contact_phone: string } }>("/site-info");

  const mode = params.get("mode");
  const start = params.get("start");
  const here = `${pathname}?${params.toString()}`;

  const [reason, setReason] = useState("");
  const [adult, setAdult] = useState(false);
  const [terms, setTerms] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [quote, setQuote] = useState<{ fee_minor: number; duration_minutes: number } | null>(null);
  const [termsVersion, setTermsVersion] = useState<string | null>(null);
  const [result, setResult] = useState<Appointment | null>(null);
  // One key per visit to this screen: a retry after a lost response replays the first result (no duplicate booking).
  const key = useRef(newKey());

  useEffect(() => {
    if (status === "guest") router.replace(`/login?next=${encodeURIComponent(here)}`);
  }, [status, router, here]);

  if (doctorQuery.error instanceof ApiError && doctorQuery.error.status === 404) {
    return (
      <Container className="py-10">
        <Notice title="This doctor profile is not available" action={<Link href="/doctors" className="font-semibold text-brand-blue hover:underline">Back to the doctors</Link>}>
          <p>The profile may have been unpublished or the address is wrong.</p>
        </Notice>
      </Container>
    );
  }
  if (doctorQuery.error || siteQuery.error) {
    return (
      <Container className="py-10">
        <ErrorBlock message="This page could not be loaded." onRetry={() => { doctorQuery.reload(); siteQuery.reload(); }} />
      </Container>
    );
  }
  if (status !== "authenticated" || !user || !doctorQuery.data || !siteQuery.data) {
    return (
      <Container className="py-10">
        <div role="status" className="flex min-h-[40vh] items-center justify-center gap-3 text-slate-600">
          <Spinner /> {status === "guest" ? "Taking you to sign in…" : "Loading…"}
        </div>
      </Container>
    );
  }

  const doctor = doctorQuery.data.data;
  const policy = siteQuery.data.data.booking;
  const profileHref = `/doctors/${encodeURIComponent(slug)}#availability`;
  const service = doctor.services.find((s) => s.mode === mode);
  const startDate = start ? new Date(start) : null;
  const validStart = startDate !== null && Number.isFinite(startDate.getTime());

  // Who may book here (Phase 3 UI-PUB-005 access rules).
  if (!can(user, "appointments.book_self")) {
    const staff = can(user, "appointments.book_for_patient");
    return (
      <Container className="py-10">
        <Notice title={staff ? "Book from your workspace" : "A patient account is needed"}>
          <p>{staff ? "To book for a patient, use New booking in your workspace." : "Booking needs a patient account. Please contact UHC to add one."}</p>
        </Notice>
      </Container>
    );
  }
  if (user.email_verification_required !== false && !user.email_verified) {
    return (
      <Container className="py-10">
        <Notice title="Verify your email to book">
          <p>We need a verified email address so we can send you confirmations.</p>
          <EmailVerificationNotice />
        </Notice>
      </Container>
    );
  }
  if (!service || !validStart || !start) {
    return (
      <Container className="py-10">
        <Notice title="Choose a time first" action={<Link href={profileHref} className="font-semibold text-brand-blue hover:underline">Choose a time on {doctor.name}&apos;s profile</Link>}>
          <p>We could not find the time you selected.</p>
        </Notice>
      </Container>
    );
  }

  // Back to the profile with the same mode and day; "Change time" also restores the chosen time if it is still free.
  const pickAgain = (keepTime: boolean) =>
    `/doctors/${encodeURIComponent(slug)}?mode=${service.mode}&date=${ymd(start)}${keepTime ? `&start=${encodeURIComponent(start)}` : ""}#availability`;

  // An old link or a long pause: the chosen time has already started (the API would refuse it anyway).
  if (!result && clock !== null && startDate.getTime() <= clock) {
    return (
      <Container className="py-10">
        <Notice title="That time has passed" action={<Link href={pickAgain(false)} className="font-semibold text-brand-blue hover:underline">Choose another time</Link>}>
          <p>The time you picked with {doctor.name} has already started. Please choose a new one.</p>
        </Notice>
      </Container>
    );
  }

  const shownFee = quote?.fee_minor ?? service.fee_minor;
  const shownMinutes = quote?.duration_minutes ?? service.duration_minutes;
  const endIso = new Date(startDate.getTime() + shownMinutes * 60_000).toISOString();
  const photo = MODE_PHOTO[service.mode as Mode];
  const cutoff = policy.cancel_cutoff_hours;

  // -------------------------------------------------------------- result (UI-PUB-006)
  if (result) {
    return (
      <Container className="py-8 md:py-12">
        <div className="mx-auto max-w-5xl">
          <Stepper current={3} />
          <div className="mt-8 grid overflow-hidden rounded-lg bg-white ring-1 ring-slate-200/70 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div className="p-7 md:p-10">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white">
                <Icon name="check" className="h-8 w-8" strokeWidth={3} />
              </span>
              <h1 className="mt-5 text-3xl font-bold text-brand-navy">Appointment requested</h1>
              <p className="mt-2 text-slate-700">Your request has been sent to {doctor.name}&apos;s clinic. It is not confirmed yet.</p>
              <div className="mt-5 flex flex-wrap items-center gap-3 rounded-lg bg-surface px-4 py-3">
                <span className="text-sm text-slate-600">Reference</span>
                <CopyReference reference={result.reference} />
                <Pill tone="amber" icon="clock">Awaiting confirmation</Pill>
              </div>
              <p className="mt-5 font-semibold text-brand-navy">{dateLong(result.starts_at)}</p>
              <p className="text-slate-700">
                {range(result.starts_at, result.ends_at)} · {modeLabel(result.mode)} · {fee(result.fee_minor)}
              </p>
              {result.expires_at && (
                <p className="mt-4 flex gap-2 text-sm text-slate-700">
                  <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" />
                  <span>
                    We&apos;ll confirm by{" "}
                    <strong>
                      {time(result.expires_at)} IST {clock === null || ymd(result.expires_at) === ymd(clock) ? "today" : `on ${dateShort(result.expires_at)}`}
                    </strong>
                    . If it is not confirmed by then, the request expires and the time is released.
                  </span>
                </p>
              )}
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link href={`/dashboard/appointments/${result.reference}`} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-brand-blue px-6 font-semibold text-white hover:bg-brand-blue-dark">
                  View appointment <Icon name="arrowRight" className="h-4 w-4" />
                </Link>
                <Link href="/doctors" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-slate-300 px-6 font-semibold text-brand-navy hover:border-brand-blue">
                  Back to doctors
                </Link>
              </div>
            </div>
            <div className="relative hidden min-h-72 md:block">
              <Image src={photo.src} alt={photo.alt} fill sizes="400px" className="object-cover" />
            </div>
          </div>
        </div>
      </Container>
    );
  }

  // -------------------------------------------------------------- review (UI-PUB-005)
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (sending) return;
    if (!adult || !terms) return setShowErrors(true);
    setSending(true);
    setProblem(null);
    setFieldErrors({});
    try {
      const created = await post<Appointment>(
        "/appointments",
        {
          doctor_id: doctor.id,
          mode: service!.mode,
          starts_at: start,
          quoted_fee_minor: shownFee,
          quoted_duration_minutes: shownMinutes,
          consent: true,
          consent_version: termsVersion ?? policy.terms_version,
          ...(reason.trim() ? { reason_for_visit: reason.trim() } : {}),
        },
        key.current,
      );
      setResult(created);
      window.scrollTo({ top: 0 });
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.code === "SLOT_UNAVAILABLE") setProblem({ kind: "slot", text: "This time is no longer available. Please choose another time." });
        else if (error.code === "PATIENT_OVERLAP") setProblem({ kind: "overlap", text: "You already have an appointment at this time." });
        else if (error.code === "QUOTE_CHANGED") {
          const next = { fee_minor: Number(error.details.fee_minor), duration_minutes: Number(error.details.duration_minutes) };
          setQuote(next);
          setAdult(false);
          setTerms(false);
          setProblem({ kind: "fee", text: `The consultation fee has changed from ${fee(shownFee)} to ${fee(next.fee_minor)}. Please review before continuing.` });
        } else if (error.code === "CONSENT_OUTDATED") {
          setTermsVersion(String(error.details.consent_version));
          setAdult(false);
          setTerms(false);
          setProblem({ kind: "terms", text: "The booking terms were updated. Please read them again and confirm." });
        } else if (error.status === 422) {
          setFieldErrors(error.errors);
          setProblem({ kind: "other", text: "Please check the highlighted details." });
        } else setProblem({ kind: "other", text: errorText(error) });
      } else setProblem({ kind: "other", text: errorText(error) });
    } finally {
      setSending(false);
    }
  }

  return (
    <Container className="py-8 md:py-12">
      <div className="mx-auto max-w-5xl">
        <Stepper current={2} />
        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <form onSubmit={submit} noValidate className="space-y-6 rounded-lg bg-white p-6 ring-1 ring-slate-200/70 md:p-8">
            <div>
              <p className="text-sm font-semibold text-brand-blue">Step 3 of 4</p>
              <h1 className="text-3xl font-bold text-brand-navy">Review your request</h1>
              <p className="mt-1 text-slate-700">Check the details, then send your request to the clinic.</p>
            </div>

            {problem && (
              <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
                <p className="font-semibold">{problem.text}</p>
                {problem.kind === "slot" && (
                  <Link href={pickAgain(false)} className="mt-2 inline-block font-semibold text-brand-blue underline">
                    Choose another time
                  </Link>
                )}
                {problem.kind === "overlap" && (
                  <Link href="/dashboard/appointments" className="mt-2 inline-block font-semibold text-brand-blue underline">
                    View my appointments
                  </Link>
                )}
              </div>
            )}

            <div>
              <label htmlFor="reason" className="flex items-baseline justify-between text-sm font-semibold text-brand-navy">
                Reason for visit <span className="font-normal text-slate-500">Optional</span>
              </label>
              <textarea
                id="reason"
                value={reason}
                maxLength={REASON_MAX}
                onChange={(e) => setReason(e.target.value)}
                rows={4}
                aria-describedby="reason-hint"
                aria-invalid={!!fieldErrors.reason_for_visit}
                placeholder="e.g. Follow-up on my blood test results"
                className="mt-2 block w-full rounded-md border border-slate-400 px-3.5 py-2.5 text-base text-brand-navy placeholder:text-slate-500 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/30"
              />
              <p id="reason-hint" className="mt-1 flex justify-between text-sm text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Icon name="lock" className="h-3.5 w-3.5" /> Private: only you and your doctor can see this
                </span>
                <span>{reason.length}/{REASON_MAX}</span>
              </p>
              {fieldErrors.reason_for_visit && <p className="mt-1 text-sm text-red-700">{fieldErrors.reason_for_visit[0]}</p>}
            </div>

            <fieldset className="space-y-3">
              <legend className="sr-only">Confirmations</legend>
              <label className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${adult ? "border-brand-blue bg-blue-50/40" : showErrors ? "border-red-400 bg-red-50/40" : "border-slate-300"}`}>
                <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} aria-invalid={showErrors && !adult} className="mt-0.5 h-5 w-5 accent-[#075da5]" />
                <span className="text-sm text-slate-800">I confirm I am 18 or older and booking for myself.</span>
              </label>
              <label className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${terms ? "border-brand-blue bg-blue-50/40" : showErrors ? "border-red-400 bg-red-50/40" : "border-slate-300"}`}>
                <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} aria-invalid={showErrors && !terms} className="mt-0.5 h-5 w-5 accent-[#075da5]" />
                <span className="text-sm text-slate-800">
                  I agree to the{" "}
                  <Link href="/terms" target="_blank" className="font-semibold text-brand-blue underline">consultation terms</Link> and{" "}
                  <Link href="/privacy" target="_blank" className="font-semibold text-brand-blue underline">privacy policy</Link>.
                </span>
              </label>
              {(showErrors && (!adult || !terms)) || fieldErrors.consent ? (
                <p role="alert" className="text-sm font-medium text-red-700">Please tick both boxes to send your request.</p>
              ) : null}
            </fieldset>

            <p className="flex items-start gap-2 rounded-lg bg-rose-50 p-4 text-sm text-rose-950 ring-1 ring-rose-100">
              <Icon name="alert" className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              <span>Emergency? Call <strong>112</strong> or go to the nearest emergency department. Do not use this site.</span>
            </p>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-between">
              <Link href={pickAgain(true)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 font-semibold text-slate-700 hover:bg-slate-50">
                <Icon name="arrowLeft" className="h-4 w-4" /> Change time
              </Link>
              <button type="submit" disabled={sending} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-brand-blue px-8 font-semibold text-white hover:bg-brand-blue-dark disabled:opacity-70">
                {sending ? (<><Spinner className="h-4 w-4" /> Sending request…</>) : (<>Request appointment <Icon name="arrowRight" className="h-4 w-4" /></>)}
              </button>
            </div>
          </form>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="overflow-hidden rounded-lg bg-white ring-1 ring-slate-200/70">
              <div className="relative h-36">
                <Image src={photo.src} alt={photo.alt} fill sizes="360px" className="object-cover" />
              </div>
              <div className="flex items-center gap-3 px-6 pt-5">
                <DoctorAvatar name={doctor.name} photo={doctor.photo_url} size="md" />
                <div>
                  <p className="font-display font-bold text-brand-navy">{doctor.name}</p>
                  <p className="text-sm text-slate-600">{doctor.specializations.join(", ")}</p>
                </div>
              </div>
              <dl className="divide-y divide-slate-100 px-6 text-sm">
                <div className="flex items-center justify-between py-4">
                  <dt className="text-slate-600">Mode</dt>
                  <dd className="font-semibold text-brand-navy">{modeLabel(service.mode as Mode)}</dd>
                </div>
                <div className="py-4">
                  <dt className="text-slate-600">Date and time</dt>
                  <dd className="mt-1 font-semibold text-brand-navy">{dateLong(start)}<br />{range(start, endIso)} · {shownMinutes} min</dd>
                </div>
                <div className="py-4">
                  <dt className="text-slate-600">Where</dt>
                  <dd className="mt-1 font-semibold text-brand-navy">{service.mode === "online" ? "Online: the doctor shares the link before the appointment" : (doctor.location ?? "UHC clinic")}</dd>
                </div>
                <div className="flex items-center justify-between py-4">
                  <dt className="text-slate-600">Consultation fee</dt>
                  <dd className="font-display text-2xl font-bold text-brand-navy">{fee(shownFee)}</dd>
                </div>
              </dl>
              <p className="bg-surface px-6 py-4 text-sm text-slate-700">
                Pay at the clinic or as instructed. No online payment. Free cancellation up to {cutoff} hour{cutoff === 1 ? "" : "s"} before the start.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </Container>
  );
}
