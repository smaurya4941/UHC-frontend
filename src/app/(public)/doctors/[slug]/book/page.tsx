import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "@/components/ui/Icon";
import { Container } from "@/components/premium/Section";
import { BookingFlow } from "@/features/demo/BookingFlow";
import { DOCTORS, doctorBySlug, type Mode } from "@/lib/demo/data";

export const metadata: Metadata = { title: "Review your appointment request", robots: { index: false } };

export function generateStaticParams() {
  return DOCTORS.map((d) => ({ slug: d.slug }));
}

async function Flow({ params, searchParams }: PageProps<"/doctors/[slug]/book">) {
  const [{ slug }, q] = await Promise.all([params, searchParams]);
  const doctor = doctorBySlug(slug);
  if (!doctor) notFound();
  const mode = q.mode as Mode;
  const date = typeof q.date === "string" ? q.date : "";
  const time = typeof q.time === "string" ? q.time : "";
  const valid = doctor.services.some((s) => s.mode === mode) && /^\d{4}-\d{2}-\d{2}$/.test(date) && /^\d{2}:\d{2}$/.test(time);

  if (!valid) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl bg-white p-10 text-center shadow-lift">
        <Icon name="calendar" className="mx-auto h-10 w-10 text-brand-blue" />
        <h1 className="mt-4 text-2xl font-extrabold text-ink">Choose a time first</h1>
        <p className="mt-2 text-slate-600">Pick a consultation mode, date and time on the doctor&apos;s profile.</p>
        <Link href={`/doctors/${slug}#book`} className="mt-6 inline-flex rounded-xl bg-brand-gradient px-6 py-3 font-semibold text-white">
          Choose a time
        </Link>
      </div>
    );
  }
  return <BookingFlow slug={slug} mode={mode} date={date} time={time} />;
}

export default function BookPage(props: PageProps<"/doctors/[slug]/book">) {
  return (
    <section className="bg-mesh py-12 md:py-16">
      <Container>
        <Suspense fallback={<div className="mx-auto h-[600px] max-w-5xl animate-pulse rounded-[2rem] bg-white/60" />}>
          <Flow {...props} />
        </Suspense>
      </Container>
    </section>
  );
}
