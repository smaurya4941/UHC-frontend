import { getTestimonials, type TestimonialRole } from "@/lib/testimonials";
import { TestimonialCarousel } from "./TestimonialCarousel";

const sections = {
  patient: {
    id: "home-testimonials",
    title: "Testimonials",
    description: "Experiences booking and visiting Unified Health Clinics.",
  },
  doctor: {
    id: "clinic-testimonials",
    title: "What doctors say",
    description: "Experiences with UHC’s clinics and practice support.",
  },
};

export async function Testimonials({ role }: { role: TestimonialRole }) {
  const items = await getTestimonials(role);
  if (items.length === 0) return null;
  const { id, title, description } = sections[role];

  return (
    <section aria-labelledby={`${id}-title`} id={id} className="relative isolate w-full scroll-mt-24 overflow-hidden bg-linear-to-b from-white via-sky-50 to-white py-14 md:py-20">
      <Waves className="pointer-events-none absolute inset-x-0 -bottom-6 -z-10 h-64 w-full opacity-60" />
      <Waves className="pointer-events-none absolute inset-x-0 -top-10 -z-10 h-56 w-full rotate-180 opacity-40" />
      <div className="mx-auto w-full max-w-7xl px-5 md:px-8">
        <div className="mx-auto mb-9 max-w-2xl text-center">
          <h2 id={`${id}-title`} className="text-3xl leading-tight font-bold text-brand-navy md:text-[2.5rem]">{title}</h2>
          <p className="mt-3 text-slate-600">{description}</p>
        </div>
        <TestimonialCarousel items={items} />
      </div>
    </section>
  );
}

/** Decorative flowing lines, drawn in code so no image has to load. */
function Waves({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 960 200" preserveAspectRatio="none" fill="none" stroke="#7fb2dc" strokeWidth="1" vectorEffect="non-scaling-stroke" className={className}>
      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} d={`M0 ${40 + i * 7} C 160 ${i * 5} 300 ${110 + i * 4} 480 ${70 + i * 6} S 800 ${20 + i * 8} 960 ${60 + i * 5}`} />
      ))}
    </svg>
  );
}
