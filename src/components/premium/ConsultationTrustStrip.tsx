import { Icon, type IconName } from "@/components/ui/Icon";

const trustPoints: { icon: IconName; title: string; text: string }[] = [
  { icon: "shield", title: "Verified doctors", text: "Registration checked" },
  { icon: "rupee", title: "Fees shown upfront", text: "No surprises at booking" },
  { icon: "video", title: "Video or in-clinic", text: "Choose what suits you" },
  { icon: "users", title: "Reception support", text: "Help at every step" },
];

export function ConsultationTrustStrip({ className = "" }: { className?: string }) {
  return (
    <section aria-label="Why book with UHC" className={`bg-white ${className}`}>
      <ul className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-x-4 gap-y-4 px-5 py-5 sm:gap-x-6 md:px-8 lg:grid-cols-4">
        {trustPoints.map(({ icon, title, text }) => (
          <li key={title} className="flex items-center gap-2 sm:gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface text-brand-teal-dark">
              <Icon name={icon} className="size-5" />
            </span>
            <span className="min-w-0 text-sm leading-snug">
              <span className="block font-semibold text-brand-navy">{title}</span>
              <span className="block text-slate-600">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
