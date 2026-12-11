// Phase 6 API-wired public directory (GET /api/v1/doctors). Kept for backend integration;
// the demo UI at app/(public)/doctors uses fictional data from src/lib/demo until then.
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { api, Paginated } from "@/lib/api";
import { Doctor, Item, fee, modeLabel } from "@/features/doctors/types";
import { Field, SelectField } from "@/components/ui/Field";
import { Button, ButtonLink } from "@/components/ui/Button";

async function Directory({ searchParams }: PageProps<"/doctors">) {
  const input = await searchParams;
  const query = new URLSearchParams();
  for (const key of ["q", "mode", "specialization", "language", "page"])
    if (typeof input[key] === "string" && input[key])
      query.set(key, input[key]);
  const get = <T,>(path: string) =>
    api<Paginated<T>>("/api/v1/" + path, path.startsWith("doctors?") ? { cache: "no-store" } : { next: { revalidate: 30 } });
  const results = await Promise.all([
    get<Doctor>("doctors?" + query),
    get<Item>("specializations"),
    get<Item>("languages"),
  ]).catch(() => null);
  if (!results)
    return (
      <p role="alert">
        The directory is unavailable.{" "}
        <Link href="/doctors" className="underline">
          Try again
        </Link>
      </p>
    );
  const [doctors, specs, languages] = results;
  const pageLink = (page: number) => {
    const p = new URLSearchParams(query);
    p.set("page", String(page));
    return "/doctors?" + p;
  };
  return (
    <>
      <form
        className="grid gap-4 rounded-xl bg-surface p-5 sm:grid-cols-2 lg:grid-cols-5"
        action="/doctors"
      >
        <Field
          label="Name or specialization"
          name="q"
          defaultValue={query.get("q") ?? ""}
        />
        {(
          [
            ["specialization", "Specialization", specs.data],
            ["language", "Language", languages.data],
          ] as const
        ).map(([key, label, options]) => (
          <SelectField
            key={key}
            name={key}
            label={label}
            defaultValue={query.get(key) ?? ""}
          >
            <option value="">All</option>
            {options.map((i) => (
              <option key={i.id} value={i.slug}>
                {i.name}
              </option>
            ))}
          </SelectField>
        ))}
        <SelectField
          label="Consultation mode"
          name="mode"
          defaultValue={query.get("mode") ?? ""}
        >
          <option value="">All</option>
          <option value="online">Online</option>
          <option value="in_clinic">In-clinic</option>
        </SelectField>
        <Button className="self-end">Search</Button>
      </form>
      <p className="my-5">{doctors.meta.total} doctors found</p>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {doctors.data.map((d) => (
          <article
            key={d.id}
            className="rounded-xl border border-slate-200 p-5 shadow-sm"
          >
            {d.photo_url && (
              <Image
                src={d.photo_url}
                alt=""
                width={72}
                height={72}
                unoptimized
                className="rounded-full"
              />
            )}
            <h2 className="mt-3 text-xl font-bold">{d.name}</h2>
            <p>{d.specializations.join(", ")}</p>
            <p>{d.languages.join(", ")}</p>
            <ul className="my-4">
              {d.services.map((s) => (
                <li key={s.mode}>
                  {modeLabel(s.mode)} · {fee(s.fee_minor)}
                </li>
              ))}
            </ul>
            <ButtonLink href={"/doctors/" + d.slug}>View profile</ButtonLink>
          </article>
        ))}
      </div>
      {!doctors.data.length && (
        <Link className="underline" href="/doctors">
          Clear filters
        </Link>
      )}
      <nav aria-label="Directory pages" className="mt-5 flex gap-5">
        {doctors.meta.page > 1 && (
          <Link href={pageLink(doctors.meta.page - 1)}>Previous page</Link>
        )}
        {doctors.meta.page * doctors.meta.per_page < doctors.meta.total && (
          <Link href={pageLink(doctors.meta.page + 1)}>Next page</Link>
        )}
      </nav>
    </>
  );
}
export function LiveDirectoryPage(props: PageProps<"/doctors">) {
  return (
    <section className="mx-auto max-w-7xl space-y-6 px-5 py-10">
      <h1 className="text-4xl font-bold text-brand-navy">Find a doctor</h1>
      <Suspense fallback={<p>Loading doctors…</p>}>
        <Directory {...props} />
      </Suspense>
    </section>
  );
}
