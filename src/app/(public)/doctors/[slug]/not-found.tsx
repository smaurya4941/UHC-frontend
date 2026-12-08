import Link from "next/link";
export default function Missing() {
  return (
    <section className="mx-auto max-w-3xl p-8">
      <h1>This doctor profile is not available.</h1>
      <Link href="/doctors">Return to directory</Link>
    </section>
  );
}
