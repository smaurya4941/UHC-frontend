import { Suspense } from "react";
import { DemoBanner } from "@/components/layout/DemoBanner";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { PublicHeader } from "@/components/layout/PublicHeader";

export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <Suspense fallback={<header className="min-h-16" />}>
        <DemoBanner />
        <PublicHeader />
      </Suspense>
      <main id="main" className="flex-1">
        {children}
      </main>
      <Suspense>
        <PublicFooter />
      </Suspense>
    </>
  );
}
