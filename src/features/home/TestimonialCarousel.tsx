"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import type { Testimonial } from "@/lib/testimonials";

const ROLE_LABEL = { patient: "Patient", doctor: "Doctor" } as const;
const ROLE_STYLE = {
  patient: "bg-sky-100 text-brand-blue-dark",
  doctor: "bg-teal-100 text-brand-teal-dark",
} as const;

function initials(name: string) {
  const parts = name.replace(/^dr\.?\s+/i, "").trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

/** Scroll-snap carousel: 1 card on phones, 2 on tablets, 3 on desktop. Arrows and swipe both work. */
export function TestimonialCarousel({ items }: { items: Testimonial[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  }, []);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update, items.length]);

  function move(dir: 1 | -1) {
    const el = track.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * (card.offsetWidth + 20), behavior: reduce ? "auto" : "smooth" });
  }

  const arrow = "grid h-11 w-11 place-items-center rounded-full bg-white text-brand-navy shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div>
      <ul
        ref={track}
        onScroll={update}
        aria-label="Testimonials"
        tabIndex={0}
        className="-mx-2 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-2 pt-2 pb-6 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-brand-teal-dark [&::-webkit-scrollbar]:hidden"
      >
        {items.map((t) => (
          <li key={t.id} className="w-full shrink-0 snap-start sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.84rem)]">
            <figure className="flex h-full flex-col rounded-2xl bg-white/80 p-6 shadow-[0_10px_30px_-12px_rgba(11,46,89,0.25)] ring-1 ring-white backdrop-blur">
              <figcaption className="flex items-center gap-3.5">
                <span aria-hidden="true" className={`grid h-14 w-14 shrink-0 place-items-center rounded-full text-lg font-bold ${ROLE_STYLE[t.author_role]}`}>
                  {initials(t.author_name)}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-lg font-semibold text-brand-navy">{t.author_name}</span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${ROLE_STYLE[t.author_role]}`}>
                      <Icon name={t.author_role === "doctor" ? "stethoscope" : "user"} className="h-3 w-3" /> {ROLE_LABEL[t.author_role]}
                    </span>
                    {t.author_title && <span>{t.author_title}</span>}
                  </span>
                </span>
              </figcaption>
              <blockquote className="mt-5 text-base leading-relaxed text-slate-700">&ldquo;{t.quote}&rdquo;</blockquote>
            </figure>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex justify-center gap-3">
        <button type="button" aria-label="Previous testimonials" disabled={edge.start} onClick={() => move(-1)} className={arrow}>
          <Icon name="chevronLeft" className="h-5 w-5" />
        </button>
        <button type="button" aria-label="Next testimonials" disabled={edge.end} onClick={() => move(1)} className={arrow}>
          <Icon name="chevronRight" className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
