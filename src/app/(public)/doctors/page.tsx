import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { DoctorCard } from "@/components/premium/DoctorCard";
import { Container } from "@/components/premium/Section";
import { api, API_BASE, type Paginated, type Resource } from "@/lib/api";
import type { Doctor, Item } from "@/features/doctors/types";

export const metadata: Metadata = {
  title: "Find a doctor",
  description: "Search verified UHC doctors by name, specialization, language and consultation mode.",
};

const perPage = 6;
const modes = [
  { value: "online", label: "Online" },
  { value: "in_clinic", label: "In-clinic" },
];
const filterClass = "mt-1 block min-h-11 w-full rounded-md border border-slate-500 bg-white px-3 text-sm text-brand-navy";

type Filters = { q: string; specialization: string; mode: string; language: string; page: number };

async function Directory({ searchParams }: PageProps<"/doctors">) {
  const input = await searchParams;
  const read = (key: string) => typeof input[key] === "string" ? input[key].trim() : "";
  const selectedMode = modes.find((mode) => mode.value === read("mode"));
  const filters: Filters = {
    q: read("q").slice(0, 120),
    specialization: read("specialization").slice(0, 140),
    mode: selectedMode?.value ?? "",
    language: read("language").slice(0, 140),
    page: /^[1-9]\d{0,7}$/.test(read("page")) ? Number(read("page")) : 1,
  };

  function queryFor(changes: Partial<Filters>) {
    const next = { ...filters, page: 1, ...changes };
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(next)) {
      if (value && !(key === "page" && value === 1)) search.set(key, String(value));
    }
    return search;
  }

  function href(changes: Partial<Filters>) {
    const query = queryFor(changes);
    return query.size ? `/doctors?${query}` : "/doctors";
  }

  const query = queryFor({ page: filters.page });
  query.set("per_page", String(perPage));
  const [results, specializations, languages] = await Promise.all([
    api<Paginated<Doctor>>(`${API_BASE}/doctors?${query}`, { cache: "no-store" }),
    api<Resource<Item[]>>(`${API_BASE}/specializations`, { cache: "no-store" }),
    api<Resource<Item[]>>(`${API_BASE}/languages`, { cache: "no-store" }),
  ]).catch(() => [null, null, null] as const);
  const total = results?.meta.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const page = results?.meta.page ?? filters.page;
  const shown = results?.data ?? [];
  const firstPage = Math.max(1, Math.min(page - 2, pages - 4));
  const pageNumbers = Array.from({ length: Math.min(pages, 5) }, (_, i) => firstPage + i);
  const active = [
    { label: filters.q && `“${filters.q}”`, clear: href({ q: "" }) },
    { label: specializations?.data.find((item) => item.slug === filters.specialization)?.name ?? filters.specialization, clear: href({ specialization: "" }) },
    { label: selectedMode?.label ?? filters.mode, clear: href({ mode: "" }) },
    { label: languages?.data.find((item) => item.slug === filters.language)?.name ?? filters.language, clear: href({ language: "" }) },
  ].filter((filter) => filter.label);

  return (
    <>
      <form action="/doctors" role="search" aria-label="Find a doctor">
        <section className="bg-brand-navy py-7 text-white sm:py-9">
          <div className="mx-auto max-w-3xl px-5 md:px-8">
            <h1 className="text-center text-3xl font-bold sm:text-4xl">Find a doctor</h1>
            <p className="mt-2 text-center text-sm text-slate-200">Compare specialties, fees and available appointments at UHC.</p>
            <div className="mt-5 flex rounded-md bg-white">
              <label className="flex min-w-0 flex-1 items-center gap-2.5 px-3 text-brand-navy">
                <Icon name="search" className="h-5 w-5 shrink-0 text-brand-blue" />
                <span className="sr-only">Doctor name or specialty</span>
                <input name="q" type="search" maxLength={120} defaultValue={filters.q} placeholder="Name or specialty" className="min-h-12 w-full min-w-0 text-sm placeholder:text-slate-600 focus-visible:outline-offset-[-3px]" />
              </label>
              <Button className="shrink-0" type="submit">Search</Button>
            </div>
          </div>
        </section>

        <div className="border-b border-slate-200 bg-surface">
          <Container className="grid grid-cols-2 items-end gap-3 py-4 md:flex md:flex-wrap">
            <label className="min-w-0 text-xs font-semibold text-slate-700 md:w-52">
              Specialty
              <select name="specialization" defaultValue={filters.specialization} className={filterClass}>
                <option value="">All specialties</option>
                {(specializations?.data ?? []).map((specialty) => <option key={specialty.slug} value={specialty.slug}>{specialty.name}</option>)}
              </select>
            </label>
            <label className="min-w-0 text-xs font-semibold text-slate-700 md:w-44">
              Consultation mode
              <select name="mode" defaultValue={filters.mode} className={filterClass}>
                <option value="">All modes</option>
                {modes.map((mode) => <option key={mode.value} value={mode.value}>{mode.label}</option>)}
              </select>
            </label>
            <label className="min-w-0 text-xs font-semibold text-slate-700 md:w-44">
              Language
              <select name="language" defaultValue={filters.language} className={filterClass}>
                <option value="">Any language</option>
                {languages?.data.map((language) => <option key={language.id} value={language.slug}>{language.name}</option>)}
              </select>
            </label>
            <Button type="submit" variant="secondary">Apply filters</Button>
          </Container>
        </div>
      </form>

      <Container className="grid items-start gap-6 py-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-8">
        <section aria-labelledby="results-heading" className="min-w-0">
          <h2 id="results-heading" className="text-2xl font-bold text-brand-navy" aria-live="polite">
            {results ? `${total} ${total === 1 ? "doctor" : "doctors"} found` : "Doctor directory"}
          </h2>

          {active.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {active.map((filter) => (
                <Link key={filter.clear} href={filter.clear} className="inline-flex min-h-9 items-center gap-1 rounded-md bg-surface px-2.5 text-sm font-semibold text-brand-blue hover:underline">
                  <span className="wrap-anywhere">{filter.label}</span>
                  <Icon name="x" className="h-4 w-4 shrink-0" />
                  <span className="sr-only">Remove filter</span>
                </Link>
              ))}
              <Link href="/doctors" className="inline-flex min-h-9 items-center text-sm font-semibold text-brand-blue hover:underline">Clear all</Link>
            </div>
          )}

          {!results ? (
            <p role="alert" className="mt-4 rounded-lg border border-slate-200 p-6">
              The directory is temporarily unavailable. <Link href={href({ page: filters.page })} className="font-semibold text-brand-blue underline">Try again</Link>
            </p>
          ) : shown.length ? (
            <div className="mt-4 grid gap-3">
              {shown.map((doctor) => <DoctorCard key={doctor.slug} doctor={doctor} mode={selectedMode?.value} />)}
            </div>
          ) : (
            <div className="mt-4 rounded-lg border border-slate-200 p-6">
              <h3 className="font-bold text-brand-navy">{total ? "No doctors on this page" : "No doctors match these filters"}</h3>
              {filters.specialization === "dentistry" && (
                <p className="mt-1 text-sm text-slate-600">For help arranging a dental appointment, <Link href="/contact" className="font-semibold text-brand-blue underline">contact UHC reception</Link>.</p>
              )}
              <p className="mt-1 text-sm text-slate-600">Try another name, specialty, consultation mode or language.</p>
              <Link href="/doctors" className="mt-2 inline-flex min-h-10 items-center text-sm font-semibold text-brand-blue hover:underline">Clear all filters</Link>
            </div>
          )}

          {results && pages > 1 && (
            <nav aria-label="Directory pages" className="mt-6 flex flex-wrap gap-2">
              {page > 1 && <Link href={href({ page: Math.min(page - 1, pages) })} className="rounded-md border border-slate-300 px-3 py-2 text-sm text-brand-blue hover:bg-surface">Previous</Link>}
              {pageNumbers.map((number) => (
                <Link key={number} href={href({ page: number })} aria-label={`Page ${number}`} aria-current={number === page ? "page" : undefined} className={`rounded-md border px-3 py-2 text-sm font-semibold ${number === page ? "border-brand-blue bg-brand-blue text-white" : "border-slate-300 text-brand-blue hover:bg-surface"}`}>
                  {number}
                </Link>
              ))}
              {page < pages && <Link href={href({ page: page + 1 })} className="rounded-md border border-slate-300 px-3 py-2 text-sm text-brand-blue hover:bg-surface">Next</Link>}
            </nav>
          )}
        </section>

        <aside aria-label="Consulting at UHC" className="rounded-lg border border-slate-200 bg-surface p-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-brand-navy">
            <Icon name="shield" className="h-5 w-5 text-brand-teal-dark" /> Verified doctors
          </h2>
          <p className="mt-2 text-sm text-slate-700">UHC checks medical registration and qualifications before a doctor’s profile goes live.</p>
          <Link href="/consult" className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-blue hover:underline">
            How consultations work <Icon name="arrowRight" className="h-4 w-4" />
          </Link>
        </aside>
      </Container>
    </>
  );
}

export default function DoctorsPage(props: PageProps<"/doctors">) {
  return (
    <Suspense fallback={<div role="status" className="bg-surface p-10 text-center text-sm text-brand-navy">Loading doctors…</div>}>
      <Directory {...props} />
    </Suspense>
  );
}
