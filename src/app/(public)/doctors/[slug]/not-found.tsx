import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export default function Missing() {
  return (
    <section className="bg-mesh px-5 py-24 text-center">
      <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white text-brand-blue shadow-lift">
        <Icon name="stethoscope" className="h-9 w-9" />
      </span>
      <h1 className="mt-6 text-3xl font-extrabold text-ink">This doctor profile is not available</h1>
      <p className="mx-auto mt-2 max-w-md text-slate-600">The profile may have been unpublished or the link is incorrect.</p>
      <ButtonLink href="/doctors" size="lg" className="mt-8">
        Browse all doctors <Icon name="arrowRight" className="h-5 w-5" />
      </ButtonLink>
    </section>
  );
}
