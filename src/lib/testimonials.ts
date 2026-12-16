import { api, API_BASE, type Resource } from "@/lib/api";

export type TestimonialRole = "patient" | "doctor";

export type Testimonial = {
  id: string;
  author_name: string;
  author_role: TestimonialRole;
  author_title: string | null;
  quote: string;
};

/** Fetch published quotes on each request so recent admin changes appear on the public site. */
export async function getTestimonials(role: TestimonialRole): Promise<Testimonial[]> {
  const result = await api<Resource<Testimonial[]>>(`${API_BASE}/testimonials?role=${role}`, { cache: "no-store" }).catch(() => null);
  return result?.data.filter(({ author_role }) => author_role === role) ?? [];
}
