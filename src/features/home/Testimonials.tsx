import { getTestimonials } from "@/lib/testimonials";
import { TestimonialCarousel } from "./TestimonialCarousel";

/** Home-page testimonials from patients and doctors; hidden when none are published. */
export async function Testimonials() {
  const items = await getTestimonials();
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="home-testimonials-title" id="home-testimonials" className="relative isolate w-full scroll-mt-24 overflow-hidden bg-gradient-to-br from-sky-100 via-white to-rose-50 py-14 md:py-20">
      <Waves className="pointer-events-none absolute inset-x-0 -bottom-6 -z-10 h-64 w-full opacity-60" />
      <Waves className="pointer-events-none absolute inset-x-0 -top-10 -z-10 h-56 w-full rotate-180 opacity-40" />
      <div className="mx-auto w-full max-w-7xl px-5 md:px-8">
        <div className="mx-auto mb-9 max-w-2xl text-center">
          <h2 id="home-testimonials-title" className="text-3xl leading-tight font-bold text-brand-navy md:text-[2.5rem]">Testimonials</h2>
          <p className="mt-3 text-slate-600">Hear from the patients who book with us and the doctors who consult through UHC.</p>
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
