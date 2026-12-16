import type { Metadata } from "next";
import { Suspense } from "react";
import { FaqAccordion } from "@/components/premium/Blocks";
import { Testimonials } from "@/features/home/Testimonials";
import { ClinicFeatures } from "@/features/rentals/ClinicFeatures";
import { PublicDirectory } from "@/features/rentals/PublicDirectory";
import { RENT_FAQS } from "@/lib/public-catalog";
import { getSiteInfo } from "@/lib/site";

export const metadata: Metadata = {
  title: "Work with us",
  description: "Rent a ready-to-use clinic in Gurugram with appointment coordination and administrative support from Unified Health Clinics.",
};

const container = "mx-auto w-full max-w-7xl px-5 md:px-8";

export default async function ClinicsPage() {
  const { address } = await getSiteInfo();
  return (
    <>
      <PublicDirectory address={address}>
        <ClinicFeatures />
      </PublicDirectory>

      <Suspense fallback={null}>
        <Testimonials role="doctor" />
      </Suspense>

      <section aria-labelledby="clinic-faq-title" className="bg-linear-to-b from-surface to-white py-12 md:py-16">
        <div className={container}>
          <div className="mb-8">
            <h2 id="clinic-faq-title" className="text-[1.75rem] leading-tight font-bold text-brand-navy md:text-[2.125rem]">Questions about renting</h2>
          </div>
          <FaqAccordion items={RENT_FAQS} />
        </div>
      </section>
    </>
  );
}
