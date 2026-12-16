"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";

const autoplayDelay = 4000;

export function AutoScrollCarousel({ children, labelledBy, itemClassName }: {
  children: ReactNode;
  labelledBy: string;
  itemClassName: string;
}) {
  const itemCount = Children.count(children);
  const track = useRef<HTMLUListElement>(null);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focusWithinCards, setFocusWithinCards] = useState(false);

  useEffect(() => {
    const list = track.current;
    if (!list) return;
    const updateOverflow = () => setHasOverflow(list.scrollWidth - list.clientWidth > 1);
    const observer = new ResizeObserver(updateOverflow);
    observer.observe(list);
    updateOverflow();
    return () => observer.disconnect();
  }, [itemCount]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    preference.addEventListener("change", update);
    update();
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const list = track.current;
    const first = list?.children[0];
    const second = list?.children[1];
    if (!hasOverflow || reducedMotion || hovered || focusWithinCards || !list || !(first instanceof HTMLElement) || !(second instanceof HTMLElement)) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      const { top, bottom } = list.getBoundingClientRect();
      if (bottom <= 0 || top >= window.innerHeight) return;
      if (list.scrollWidth - list.clientWidth - list.scrollLeft <= 1) {
        list.scrollTo({ left: 0, behavior: "instant" });
      } else {
        list.scrollBy({ left: second.offsetLeft - first.offsetLeft, behavior: "smooth" });
      }
    }, autoplayDelay);
    return () => window.clearInterval(timer);
  }, [focusWithinCards, hasOverflow, hovered, reducedMotion, itemCount]);

  return (
    <div
      className="min-w-0"
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
    >
      <ul
        ref={track}
        aria-labelledby={labelledBy}
        onFocus={() => setFocusWithinCards(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithinCards(false);
        }}
        className="relative -mx-2 flex snap-x snap-mandatory gap-4 overflow-hidden scroll-px-2 px-2 pt-2 pb-4 motion-reduce:overflow-x-auto motion-reduce:[scrollbar-width:none] sm:gap-5"
      >
        {Children.map(children, (card) => (
          <li className={`shrink-0 snap-start ${itemClassName}`}>{card}</li>
        ))}
      </ul>
    </div>
  );
}
