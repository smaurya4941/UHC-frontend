import { cacheLife } from "next/cache";

export type Testimonial = {
  id: string;
  author_name: string;
  author_role: "patient" | "doctor";
  author_title: string | null;
  quote: string;
};

/**
 * Published testimonials from the backend (managed by admins). Server-only, cached for a few
 * minutes. If the backend is unreachable the list is empty and the section is simply hidden;
 * we never invent quotes.
 */
export async function getTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheLife("minutes");

  const backend = (process.env.BACKEND_URL ?? "http://localhost:8000").replace(/\/$/, "");
  try {
    const res = await fetch(`${backend}/api/v1/testimonials`, { headers: { Accept: "application/json" } });
    if (!res.ok) return [];
    return ((await res.json()) as { data: Testimonial[] }).data ?? [];
  } catch {
    return [];
  }
}
