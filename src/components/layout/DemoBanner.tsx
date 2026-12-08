/** Shown on local/staging builds so demo records are never mistaken for real ones (RULE-GEN-02). */
export function DemoBanner() {
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== "true") return null;

  return (
    <div className="bg-amber-100 px-4 py-1.5 text-center text-xs font-medium text-amber-900">
      Demo environment: doctors, clinics and appointments shown here are fictional.
    </div>
  );
}
