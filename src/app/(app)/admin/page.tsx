import { ButtonLink } from "@/components/ui/Button";
export default function Page() {
  return (
    <section className="space-y-5">
      <h1 className="text-3xl font-bold text-brand-navy">Admin overview</h1>
      <div className="flex flex-wrap gap-3">
        <ButtonLink href="/admin/doctors/new">Onboard doctor</ButtonLink>
        <ButtonLink href="/admin/verification" variant="secondary">
          Review credentials
        </ButtonLink>
        <ButtonLink href="/admin/staff" variant="secondary">
          Manage staff
        </ButtonLink>
      </div>
    </section>
  );
}
