import type { ReactNode } from "react";
import { DoctorPreviewGrid } from "@/components/premium/DoctorPreviewGrid";
import { api, API_BASE, type Paginated, type Resource } from "@/lib/api";
import { SPECIALIZATIONS } from "@/lib/demo/data";
import type { Doctor, Item } from "./types";

export function specialtyIcon(slug: string) {
  return SPECIALIZATIONS.find((specialty) => specialty.slug === slug)?.icon ?? "stethoscope";
}

export async function PublicSpecialties({ children }: { children: (specialties: Item[]) => ReactNode }) {
  const list = await api<Resource<Item[]>>(`${API_BASE}/specializations`, { cache: "no-store" }).catch(() => null);
  return <>{children(list?.data ?? [])}</>;
}

export async function FeaturedDoctors() {
  const list = await api<Paginated<Doctor>>(`${API_BASE}/doctors?per_page=4`, { cache: "no-store" }).catch(() => null);
  if (!list) return <p role="status" className="text-sm text-slate-600">Doctor listings are temporarily unavailable.</p>;
  if (!list.data.length) return <p className="text-sm text-slate-600">Doctor profiles will appear here once published.</p>;
  return <DoctorPreviewGrid doctors={list.data} />;
}
