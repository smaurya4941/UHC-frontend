"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Shown on local/staging builds so demo records are never mistaken for real ones (RULE-GEN-02). */
export function DemoBanner() {
  const pathname = usePathname();
  if (pathname === "/" || process.env.NEXT_PUBLIC_DEMO_MODE !== "true") return null;

  return (
    <div className="bg-vibrant-gradient px-4 py-1.5 text-center text-xs font-medium text-white [body:has(:is(#consult-title,#clinic-directory-title))_&]:bg-slate-100 [body:has(:is(#consult-title,#clinic-directory-title))_&]:bg-none [body:has(:is(#consult-title,#clinic-directory-title))_&]:text-slate-700">
      Demo preview: all doctors, clinics, patients and appointments are fictional.{" "}
      <Link href="/demo" className="font-bold underline underline-offset-2 hover:no-underline">
        Explore the demo portals →
      </Link>
    </div>
  );
}
