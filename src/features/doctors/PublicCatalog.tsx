import type { ReactNode } from "react";
import { DoctorPreviewGrid, type NextSlot } from "@/components/premium/DoctorPreviewGrid";
import type { IconName } from "@/components/ui/Icon";
import { api, API_BASE, type Paginated, type Resource } from "@/lib/api";
import type { Doctor, Item } from "./types";

const specialtyIcons: Partial<Record<string, IconName>> = {
  dentistry: "tooth",
  cardiology: "heart",
  paediatrics: "baby",
  dermatology: "sparkles",
  orthopaedics: "bone",
  gynaecology: "flower",
  ent: "ear",
  psychiatry: "brain",
};

export function specialtyIcon(slug: string): IconName {
  return specialtyIcons[slug] ?? "stethoscope";
}

export async function PublicSpecialties({ children }: { children: (specialties: Item[]) => ReactNode }) {
  const list = await api<Resource<Item[]>>(`${API_BASE}/specializations`, { cache: "no-store" }).catch(() => null);
  const specialties = list?.data ?? [];
  const dentistry = specialties.find(({ slug }) => slug === "dentistry");
  return <>{children(dentistry ? [dentistry, ...specialties.filter(({ slug }) => slug !== "dentistry")] : specialties)}</>;
}

export async function FeaturedDoctors() {
  const list = await api<Paginated<Doctor>>(`${API_BASE}/doctors?per_page=4`, { cache: "no-store" }).catch(() => null);
  if (!list) return <p role="status" className="text-sm text-slate-600">Doctor listings are temporarily unavailable.</p>;
  if (!list.data.length) return <p className="text-sm text-slate-600">Doctor profiles will appear here once published.</p>;
  // Not awaited: the cards render now and each "Next:" line streams in when this resolves.
  const slugs = list.data.map((doctor) => doctor.slug).join(",");
  const nextSlots = api<{ data: Record<string, NextSlot> }>(`${API_BASE}/doctors/next-slots?slugs=${encodeURIComponent(slugs)}`, { cache: "no-store" })
    .then((res) => res.data)
    .catch(() => ({}) as Record<string, NextSlot>);
  return <DoctorPreviewGrid doctors={list.data} nextSlots={nextSlots} />;
}
