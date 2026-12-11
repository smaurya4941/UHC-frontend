// Phase 6 API-wired doctor profile + slots. Kept for backend integration.
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { api, ApiError, Resource } from "@/lib/api";
import { Doctor, fee, modeLabel } from "@/features/doctors/types";
import { Field, SelectField } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
async function Profile({ params, searchParams }: PageProps<"/doctors/[slug]">) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const path = "/api/v1/doctors/" + encodeURIComponent(slug);
  const res = await api<Resource<Doctor>>(path, { cache: "no-store" }).catch(
    (e) => {
      if (e instanceof ApiError && e.status === 404) notFound();
      return null;
    },
  );
  if (!res)
    return <p role="alert">Could not load this profile. Please reload.</p>;
  const d = res.data;
  const mode =
    typeof query.mode === "string" ? query.mode : d.services[0]?.mode;
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const date = typeof query.date === "string" ? query.date : today;
  const slots = await api<Resource<{ start: string; end: string }[]>>(
    path + "/slots?" + new URLSearchParams({ mode, date }),
    { cache: "no-store" },
  ).catch(() => null);
  const time = (s: string) =>
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(s));
  return (
    <>
      <Link href="/doctors" className="underline">
        All doctors
      </Link>
      {d.photo_url && (
        <Image
          src={d.photo_url}
          alt=""
          width={100}
          height={100}
          unoptimized
          className="rounded-full"
        />
      )}
      <h1 className="text-4xl font-bold">{d.name}</h1>
      <p>
        {d.specializations.join(", ")} · {d.experience_years} years of
        experience
      </p>
      <p>{d.qualifications}</p>
      <p>{d.biography}</p>
      <p>
        {d.languages.join(", ")} · {d.location}
      </p>
      <ul>
        {d.services.map((s) => (
          <li key={s.mode}>
            {modeLabel(s.mode)} · {fee(s.fee_minor)} · {s.duration_minutes}{" "}
            minutes
          </li>
        ))}
      </ul>
      <h2 className="text-2xl font-bold">Consultation availability</h2>
      <form className="grid items-end gap-4 sm:grid-cols-3">
        <Field
          label="Date (India time)"
          name="date"
          type="date"
          defaultValue={date}
          required
        />
        <SelectField name="mode" label="Mode" defaultValue={mode}>
          {d.services.map((s) => (
            <option key={s.mode} value={s.mode}>
              {modeLabel(s.mode)}
            </option>
          ))}
        </SelectField>
        <Button>Check times</Button>
      </form>
      {!slots ? (
        <p role="alert">Availability could not be loaded.</p>
      ) : slots.data.length ? (
        <ul className="flex flex-wrap gap-3">
          {slots.data.map((s) => (
            <li key={s.start} className="rounded-lg bg-surface p-3">
              {time(s.start)} – {time(s.end)} IST
            </li>
          ))}
        </ul>
      ) : (
        <p>No available times for this date and mode.</p>
      )}
    </>
  );
}
export function LiveProfilePage(props: PageProps<"/doctors/[slug]">) {
  return (
    <article className="mx-auto max-w-4xl space-y-5 px-5 py-10">
      <Suspense fallback={<p>Loading profile…</p>}>
        <Profile {...props} />
      </Suspense>
    </article>
  );
}
