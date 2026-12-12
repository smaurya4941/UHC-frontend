import Link from "next/link";
import { Suspense } from "react";
import { Container } from "@/components/premium/Section";

export const metadata = { title: "Online booking", robots: { index: false } };

async function BookingStatus({ params }: Pick<PageProps<"/doctors/[slug]/book">, "params">) {
  const { slug } = await params;
  return (
    <>
      <h1 className="text-2xl font-bold text-brand-navy">Online booking is coming soon</h1>
      <Link href={`/doctors/${encodeURIComponent(slug)}#availability`} className="mt-4 inline-block font-semibold text-brand-blue hover:underline">
        View consultation availability
      </Link>
    </>
  );
}

export default function BookPage(props: PageProps<"/doctors/[slug]/book">) {
  return (
    <Container className="py-10">
      <Suspense fallback={<p role="status">Loading…</p>}>
        <BookingStatus params={props.params} />
      </Suspense>
    </Container>
  );
}
