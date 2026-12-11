"use client";

import { useRef, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";

/** Horizontal scroll-snap row with previous/next buttons beside the heading. */
export function Carousel({ label, heading, children }: { label: string; heading: ReactNode; children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const go = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };
  const btn =
    "flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink shadow-soft ring-1 ring-slate-200 transition hover:text-brand-blue hover:ring-brand-blue/40";

  return (
    <div>
      <div className="mb-8 flex items-end justify-between gap-6">
        {heading}
        <div className="hidden shrink-0 gap-2 sm:flex">
          <button type="button" onClick={() => go(-1)} className={btn} aria-label={`Previous: ${label}`}>
            <Icon name="arrowLeft" className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => go(1)} className={btn} aria-label={`Next: ${label}`}>
            <Icon name="arrowRight" className="h-5 w-5" />
          </button>
        </div>
      </div>
      <div
        ref={track}
        role="region"
        aria-label={label}
        tabIndex={0}
        className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pt-1 pb-6 [scrollbar-width:none] md:mx-0 md:scroll-px-0 md:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
    </div>
  );
}
