import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/ui/Icon";
import { DoctorCard } from "@/components/premium/DoctorCard";
import { Container, Eyebrow } from "@/components/premium/Section";
import { DOCTORS, SPECIALIZATIONS, TONES, specializationOf, type DemoDoctor } from "@/lib/demo/data";

export const metadata: Metadata = {
  title: "Find a doctor",
  description: "Search verified UHC doctors by name, specialization, language and consultation mode.",
};

const PER_PAGE = 6;
const LANGUAGES = [...new Set(DOCTORS.flatMap((d) => d.languages))].sort();
const MODES = [
  { value: "", label: "All modes" },
  { value: "online", label: "Online" },
  { value: "in_clinic", label: "In-clinic" },
];

type Filters = { q: string; specialization: string; mode: string; language: string; page: number };

function filterDoctors(f: Filters): DemoDoctor[] {
  const term = f.q.toLowerCase();
  return DOCTORS.filter(
    (d) =>
      (!term || d.name.toLowerCase().includes(term) || specializationOf(d.specialization).name.toLowerCase().includes(term)) &&
      (!f.specialization || d.specialization === f.specialization) &&
      (!f.mode || d.services.some((s) => s.mode === f.mode)) &&
      (!f.language || d.languages.includes(f.language)),
  );
}

async function Results({ searchParams }: PageProps<"/doctors">) {
  const input = await searchParams;
  const str = (k: string) => (typeof input[k] === "string" ? (input[k] as string) : "");
  const f: Filters = { q: str("q"), specialization: str("specialization"), mode: str("mode"), language: str("language"), page: Math.max(1, Number(str("page")) || 1) };

  const href = (changes: Partial<Filters>) => {
    const next = { ...f, page: 1, ...changes };
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v && !(k === "page" && v === 1)) p.set(k, String(v));
    const qs = p.toString();
    return qs ? `/doctors?${qs}` : "/doctors";
  };

  const all = filterDoctors(f);
  const pages = Math.max(1, Math.ceil(all.length / PER_PAGE));
  const page = Math.min(f.page, pages);
  const shown = all.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const countFor = (slug: string) => filterDoctors({ ...f, specialization: slug }).length;

  const active = [
    f.q && { label: `“${f.q}”`, clear: href({ q: "" }) },
    f.specialization && { label: specializationOf(f.specialization)?.name ?? f.specialization, clear: href({ specialization: "" }) },
    f.mode && { label: f.mode === "online" ? "Online" : "In-clinic", clear: href({ mode: "" }) },
    f.language && { label: f.language, clear: href({ language: "" }) },
  ].filter(Boolean) as { label: string; clear: string }[];

  return (
    <>
      {/* Search bar */}
      <form action="/doctors" className="relative z-10 -mt-10 flex flex-col gap-2 rounded-3xl bg-white p-2 shadow-lift ring-1 ring-slate-200/70 md:flex-row md:items-center">
        <label className="flex flex-1 items-center gap-3 px-4">
          <Icon name="search" className="h-5 w-5 text-slate-400" />
          <span className="sr-only">Search by doctor name or specialization</span>
          <input name="q" defaultValue={f.q} placeholder="Search by doctor name or specialization" className="w-full bg-transparent py-3 text-ink outline-none placeholder:text-slate-400" />
        </label>
        {f.specialization && <input type="hidden" name="specialization" value={f.specialization} />}
        {f.mode && <input type="hidden" name="mode" value={f.mode} />}
        <label className="sr-only" htmlFor="language">
          Language
        </label>
        <select id="language" name="language" defaultValue={f.language} className="rounded-2xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none md:w-48">
          <option value="">Any language</option>
          {LANGUAGES.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <button className="rounded-2xl bg-brand-gradient px-8 py-3 font-semibold text-white shadow-glow transition hover:brightness-110">Search</button>
      </form>

      <div className="mt-10 grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
        {/* Filters */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start" aria-label="Filters">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft">
            <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
              <Icon name="video" className="h-4 w-4 text-brand-blue" /> Consultation mode
            </h2>
            <div className="mt-3 grid grid-cols-3 gap-1 rounded-2xl bg-slate-100 p-1 text-xs font-semibold lg:grid-cols-1 xl:grid-cols-3">
              {MODES.map((m) => (
                <Link
                  key={m.value}
                  href={href({ mode: m.value })}
                  aria-current={f.mode === m.value ? "true" : undefined}
                  className={`rounded-xl px-2 py-2 text-center transition ${f.mode === m.value ? "bg-white text-brand-blue shadow-soft" : "text-slate-600 hover:text-ink"}`}
                >
                  {m.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft">
            <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
              <Icon name="stethoscope" className="h-4 w-4 text-brand-blue" /> Specialization
            </h2>
            <ul className="mt-3 space-y-1">
              <li>
                <Link href={href({ specialization: "" })} className={`flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium ${!f.specialization ? "bg-blue-50 text-brand-blue" : "text-slate-600 hover:bg-slate-50"}`}>
                  All specializations
                </Link>
              </li>
              {SPECIALIZATIONS.map((s) => {
                const n = countFor(s.slug);
                const on = f.specialization === s.slug;
                return (
                  <li key={s.slug}>
                    <Link
                      href={href({ specialization: s.slug })}
                      aria-current={on ? "true" : undefined}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${on ? "bg-blue-50 text-brand-blue" : "text-slate-600 hover:bg-slate-50"} ${n === 0 ? "opacity-50" : ""}`}
                    >
                      <span className={`flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br text-white ${TONES[s.tone].grad}`}>
                        <Icon name={s.icon} className="h-4 w-4" />
                      </span>
                      <span className="flex-1">{s.name}</span>
                      <span className="text-xs text-slate-400">{n}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-3xl bg-gradient-to-br from-violet-500 to-blue-600 p-5 text-white shadow-lift">
            <Icon name="shield" className="h-7 w-7" />
            <p className="mt-3 font-display font-bold">Every doctor is verified</p>
            <p className="mt-1 text-sm text-blue-100">UHC checks medical registration and qualifications before a profile goes live.</p>
          </div>
        </aside>

        {/* Results */}
        <section aria-labelledby="results-heading">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="results-heading" className="text-lg font-bold text-ink" aria-live="polite">
              {all.length} {all.length === 1 ? "doctor" : "doctors"} found
            </h2>
            {active.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {active.map((a) => (
                  <Link key={a.label} href={a.clear} className="inline-flex items-center gap-1 rounded-full bg-brand-navy px-3 py-1 text-xs font-semibold text-white hover:bg-brand-blue">
                    {a.label}
                    <Icon name="x" className="h-3.5 w-3.5" />
                    <span className="sr-only">Remove filter</span>
                  </Link>
                ))}
                <Link href="/doctors" className="text-xs font-semibold text-brand-blue hover:underline">
                  Clear all
                </Link>
              </div>
            )}
          </div>

          {shown.length ? (
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {shown.map((d) => (
                <DoctorCard key={d.slug} doctor={d} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-3xl border-2 border-dashed border-slate-200 bg-white px-6 py-16 text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Icon name="search" className="h-7 w-7" />
              </span>
              <h3 className="mt-4 text-xl font-bold text-ink">No doctors match these filters</h3>
              <p className="mt-1 text-slate-600">Try another specialization, mode or language.</p>
              <Link href="/doctors" className="mt-5 inline-flex font-semibold text-brand-blue hover:underline">
                Clear all filters
              </Link>
            </div>
          )}

          {pages > 1 && (
            <nav aria-label="Directory pages" className="mt-10 flex items-center justify-center gap-2">
              {page > 1 && (
                <Link href={href({ page: page - 1 })} className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white hover:border-brand-blue" aria-label="Previous page">
                  <Icon name="chevronLeft" className="h-5 w-5" />
                </Link>
              )}
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <Link
                  key={n}
                  href={href({ page: n })}
                  aria-current={n === page ? "page" : undefined}
                  className={`flex h-11 w-11 items-center justify-center rounded-xl text-sm font-bold ${n === page ? "bg-brand-gradient text-white shadow-glow" : "border border-slate-200 bg-white text-slate-700 hover:border-brand-blue"}`}
                >
                  {n}
                </Link>
              ))}
              {page < pages && (
                <Link href={href({ page: page + 1 })} className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white hover:border-brand-blue" aria-label="Next page">
                  <Icon name="chevronRight" className="h-5 w-5" />
                </Link>
              )}
            </nav>
          )}
        </section>
      </div>
    </>
  );
}

function ResultsSkeleton() {
  return (
    <div className="mt-10 grid gap-6 md:grid-cols-2 lg:ml-[312px]" aria-label="Loading doctors">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="h-72 animate-pulse rounded-3xl bg-slate-100" />
      ))}
    </div>
  );
}

export default function DoctorsPage(props: PageProps<"/doctors">) {
  return (
    <>
      <section className="relative overflow-hidden bg-mesh pt-14 pb-20">
        <Container>
          <Eyebrow>Consult a Doctor</Eyebrow>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold text-ink md:text-5xl">
            Find the right <span className="text-gradient">doctor for you</span>
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-slate-600">Compare verified specialists, consultation modes and fees, then request a time that suits you.</p>
        </Container>
      </section>
      <Container className="pb-24">
        <Suspense fallback={<ResultsSkeleton />}>
          <Results {...props} />
        </Suspense>
      </Container>
    </>
  );
}
