import { cacheLife } from "next/cache";

export type SiteInfo = {
  name: string;
  short_name: string;
  tagline: string;
  contact_phone: string;
  contact_email: string;
  address: string;
  timezone: string;
};

const FALLBACK: SiteInfo = {
  name: "Unified Health Clinics",
  short_name: "UHC",
  tagline: "Complete Care. Connected.",
  contact_phone: "+91 99999 18600",
  contact_email: "Unifiedhealthclinics@gmail.com",
  address: "C-02, DLF Alameda Central, Sector 73, Gurugram",
  timezone: "Asia/Kolkata",
};

/**
 * Public contact details, managed by admins in backend settings.
 * Server-only, cached for an hour so every page doesn't hit the API.
 */
export async function getSiteInfo(): Promise<SiteInfo> {
  "use cache";
  cacheLife("hours");

  const backend = (process.env.BACKEND_URL ?? "http://localhost:8000").replace(/\/$/, "");
  try {
    const res = await fetch(`${backend}/api/v1/site-info`, { headers: { Accept: "application/json" } });
    if (!res.ok) return FALLBACK;
    const json = (await res.json()) as { data: SiteInfo };
    return {
      ...json.data,
      contact_phone: json.data.contact_phone || FALLBACK.contact_phone,
      contact_email: json.data.contact_email || FALLBACK.contact_email,
      address: json.data.address || FALLBACK.address,
    };
  } catch {
    // The backend may be unreachable during a build.
    return FALLBACK;
  }
}
