import Image from "next/image";
import { Icon } from "@/components/ui/Icon";
import { rupees } from "./format";
import type { PublicClinic } from "./types";

export function ClinicPhoto({ clinic, sizes, className = "" }: { clinic: PublicClinic; sizes: string; className?: string }) {
  const image = clinic.images[0];
  if (!image) {
    return (
      <div aria-hidden="true" className={`absolute inset-0 grid place-items-center bg-surface text-brand-teal-dark ${className}`}>
        <Icon name="building" className="size-10" />
      </div>
    );
  }

  // Private-storage photos are streamed by the public API through the same-origin proxy.
  return <Image src={image.url} alt={image.alt} fill unoptimized sizes={sizes} className={`object-cover ${className}`} />;
}

export function PriceLine({ clinic }: { clinic: PublicClinic }) {
  return clinic.show_price && clinic.rent_minor !== null
    ? <p className="text-sm whitespace-nowrap text-slate-600"><strong className="text-lg text-brand-navy">{rupees(clinic.rent_minor)}</strong> / month</p>
    : <p className="text-sm font-semibold text-slate-700">Price on enquiry</p>;
}
