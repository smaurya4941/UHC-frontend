import { Icon } from "@/components/ui/Icon";

export function DoctorSearch() {
  return (
    <form action="/doctors" role="search" aria-label="Find a doctor" className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-300 bg-white p-1.5 focus-within:border-brand-blue">
      <label className="flex min-w-0 flex-1 items-center gap-2 px-2">
        <Icon name="search" className="size-5 shrink-0 text-brand-blue" />
        <span className="sr-only">Doctor name or speciality</span>
        <input name="q" type="search" placeholder="Doctor or speciality" className="min-h-11 w-full min-w-0 text-base text-brand-navy placeholder:text-slate-500 focus-visible:outline-none" />
      </label>
      <button type="submit" className="min-h-11 rounded-lg bg-brand-blue px-4 text-sm font-semibold text-white hover:bg-brand-blue-dark">Search</button>
    </form>
  );
}
