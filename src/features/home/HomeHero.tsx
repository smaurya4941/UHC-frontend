"use client";

import Image from "next/image";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

const banners = [
  {
    image: "/home/banner-consult.webp",
    label: "Consultations",
    title: "Specialist care, close to home",
    description: "Consult a specialist by video or visit Unified Health Clinics in Gurugram.",
  },
  {
    image: "/home/banner-practice.webp",
    label: "Clinic spaces",
    title: "Your dream clinic, our support",
    description: "Practise in a ready-to-use clinic with appointment coordination and administrative support.",
  },
];

export function HomeHero() {
  const [selected, setSelected] = useState(0);
  const banner = banners[selected];

  return (
    <section aria-labelledby="home-title" className="relative isolate overflow-hidden border-b border-slate-200 bg-surface">
      <div className="relative aspect-[16/9] sm:aspect-[2/1] lg:absolute lg:inset-0 lg:-z-10 lg:aspect-auto">
        <Image
          key={banner.image}
          src={banner.image}
          alt=""
          fill
          loading="eager"
          fetchPriority={selected === 0 ? "high" : "auto"}
          sizes="100vw"
          className="object-cover object-[72%_48%] lg:object-[center_46%]"
        />
        <div className="absolute inset-0 hidden bg-linear-to-r from-surface via-surface/65 via-37% to-transparent to-64% lg:block" />
      </div>

      <div className="mx-auto flex max-w-7xl flex-col justify-center px-5 py-8 md:px-8 lg:min-h-[34rem] lg:py-16">
        <div className="max-w-[34rem]">
          <p className="flex items-center gap-2 text-sm font-semibold text-brand-teal-dark">
            <Icon name="mapPin" className="h-4 w-4 shrink-0" />
            DLF Alameda Central, Gurugram
          </p>
          <div aria-live="polite" aria-atomic="true">
            <h1 id="home-title" className="mt-4 max-w-[12ch] text-[2.375rem] leading-[1.05] font-bold text-balance text-brand-navy sm:max-w-none sm:text-5xl lg:text-[3.75rem]">
              {banner.title}
            </h1>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-slate-700 sm:text-lg">
              {banner.description}
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/consult" size="lg">
              Consult <Icon name="arrowRight" className="h-5 w-5" />
            </ButtonLink>
            <ButtonLink href="/clinics" size="lg" variant="secondary">Work with us</ButtonLink>
          </div>
          <div role="group" aria-label="Choose a banner" className="mt-6 flex flex-wrap gap-1">
            {banners.map(({ label }, index) => (
              <button
                key={label}
                type="button"
                aria-pressed={selected === index}
                onClick={() => setSelected(index)}
                className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-sm font-semibold text-brand-navy hover:bg-white/70"
              >
                <span aria-hidden="true" className={`h-1.5 rounded-full ${selected === index ? "w-5 bg-brand-teal-dark" : "w-1.5 bg-slate-500"}`} />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
