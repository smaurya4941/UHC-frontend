import Image from "next/image";
import Link from "next/link";
import { AutoScrollCarousel } from "@/components/premium/AutoScrollCarousel";
import { Icon } from "@/components/ui/Icon";
import { PublicSpecialties, specialtyIcon } from "@/features/doctors/PublicCatalog";
import { specialityNotes, specialityPhotos } from "@/features/doctors/speciality-content";

export function SpecialityCarousel({ labelledBy, mode }: { labelledBy: string; mode?: "in_clinic" }) {
  return (
    <PublicSpecialties>{(specialties) => {
      if (!specialties.length) {
        return <p role="status" className="text-sm text-slate-600">Specialities are currently unavailable.</p>;
      }

      return (
        <AutoScrollCarousel
          labelledBy={labelledBy}
          itemClassName="w-[min(80vw,18rem)] sm:w-[calc((100%_-_1.25rem)/2)] md:w-[calc((100%_-_2.5rem)/3)] lg:w-[calc((100%_-_3.75rem)/4)]"
        >
          {specialties.map(({ name, slug }) => {
            const photo = specialityPhotos[slug];
            const note = specialityNotes[slug];
            return (
              <Link
                key={slug}
                href={{ pathname: "/doctors", query: { specialization: slug, ...(mode ? { mode } : {}) } }}
                className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-soft focus-visible:outline-brand-blue"
              >
                <div className="relative aspect-[3/2] overflow-hidden bg-linear-to-br from-blue-100 to-teal-50">
                  {photo ? (
                    <Image
                      src={photo}
                      alt=""
                      fill
                      sizes="(max-width: 639px) 288px, (max-width: 767px) 50vw, (max-width: 1023px) 33vw, 304px"
                      className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
                    />
                  ) : (
                    <span aria-hidden="true" className="grid h-full place-items-center text-brand-teal-dark">
                      <Icon name={specialtyIcon(slug)} className="size-12" />
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col px-5 pt-4 pb-3">
                  <h3 className="text-lg leading-snug font-bold text-brand-navy">{name}</h3>
                  {note && <p className="mt-1 mb-2 text-sm text-slate-600">{note}</p>}
                  <span className="mt-auto inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-brand-blue group-hover:underline">
                    Consult now <Icon name="chevronRight" className="size-4" />
                  </span>
                </div>
              </Link>
            );
          })}
        </AutoScrollCarousel>
      );
    }}</PublicSpecialties>
  );
}
