import Link from "next/link";
import { AutoScrollCarousel } from "@/components/premium/AutoScrollCarousel";
import { Icon } from "@/components/ui/Icon";
import type { Concern } from "@/lib/public-catalog";
import { ConcernIllustration } from "./ConcernIllustration";

export function ConcernCarousel({ concerns }: { concerns: readonly Concern[] }) {
  return (
    <AutoScrollCarousel labelledBy="home-concerns" itemClassName="w-36 sm:w-44 lg:w-48">
      {concerns.map(({ title, spec }) => (
        <Link
          key={spec}
          href={`/doctors?specialization=${encodeURIComponent(spec)}`}
          className="group flex h-full flex-col items-center rounded-2xl bg-white px-3 pt-5 pb-3 text-center shadow-soft hover:bg-blue-50/60 focus-visible:outline-offset-[-3px] sm:px-4 sm:pt-6"
        >
          <ConcernIllustration spec={spec} />
          <h3 className="mt-4 flex min-h-11 items-center text-sm leading-snug font-bold text-brand-navy sm:text-base">{title}</h3>
          <span className="mt-auto inline-flex min-h-11 items-center justify-center gap-1 text-sm font-semibold text-brand-blue group-hover:underline">
            Consult now <Icon name="chevronRight" className="size-4 shrink-0" />
          </span>
        </Link>
      ))}
    </AutoScrollCarousel>
  );
}
