import { Suspense } from "react";
import { BookingScreen } from "@/features/appointments/BookingScreen";

export const metadata = { title: "Review your booking request", robots: { index: false } };

async function Booking({ params }: Pick<PageProps<"/doctors/[slug]/book">, "params">) {
  const { slug } = await params;
  return <BookingScreen slug={slug} />;
}

export default function BookPage(props: PageProps<"/doctors/[slug]/book">) {
  return (
    <Suspense fallback={<div role="status" className="mx-auto max-w-5xl p-10 text-slate-600">Loading…</div>}>
      <Booking params={props.params} />
    </Suspense>
  );
}
