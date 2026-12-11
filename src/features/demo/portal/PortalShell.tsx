"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Avatar } from "@/components/premium/Avatar";
import type { Tone } from "@/lib/demo/data";

export type PortalNav = { href: string; label: string; icon: IconName; badge?: number };

/**
 * Demo portal layout (no sign-in): sidebar on desktop, top bar + bottom tab bar on mobile.
 * The real, authenticated portals use components/layout/DashboardShell.
 */
export function PortalShell({
  area,
  nav,
  user,
  children,
}: {
  area: string;
  nav: PortalNav[];
  user: { name: string; detail: string; initials: string; tone: Tone };
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [notice, setNotice] = useState(false);
  const isActive = (href: string) => (href === nav[0].href ? pathname === href : pathname === href || pathname.startsWith(href + "/"));

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-slate-200/70 bg-white px-5 py-6 lg:flex">
        <Logo href="/" />
        <p className="mt-6 px-3 text-[11px] font-bold tracking-widest text-slate-400 uppercase">{area}</p>
        <nav aria-label={area} className="mt-2 flex-1 space-y-1">
          {nav.map((item) => {
            const on = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={on ? "page" : undefined}
                className={`group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition ${on ? "bg-brand-gradient text-white shadow-glow" : "text-slate-600 hover:bg-slate-50 hover:text-ink"}`}
              >
                <Icon name={item.icon} className={`h-5 w-5 ${on ? "" : "text-slate-400 group-hover:text-brand-blue"}`} />
                <span className="flex-1">{item.label}</span>
                {item.badge ? <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${on ? "bg-white/25" : "bg-accent-coral text-white"}`}>{item.badge}</span> : null}
              </Link>
            );
          })}
        </nav>

        <div className="rounded-3xl bg-gradient-to-br from-violet-50 to-sky-50 p-4 ring-1 ring-slate-200/70">
          <p className="text-sm font-bold text-ink">Need help?</p>
          <p className="mt-1 text-xs text-slate-600">Reception: +91 120 400 0000</p>
          <Link href="/" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-blue hover:underline">
            <Icon name="arrowLeft" className="h-3.5 w-3.5" /> Back to website
          </Link>
        </div>
        <div className="mt-4 flex items-center gap-3 rounded-2xl p-2">
          <Avatar initials={user.initials} tone={user.tone} size="sm" />
          <div className="min-w-0 flex-1 text-sm">
            <p className="truncate font-bold text-ink">{user.name}</p>
            <p className="truncate text-xs text-slate-500">{user.detail}</p>
          </div>
          <Link href="/login" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-ink" aria-label="Sign out (demo)">
            <Icon name="logout" className="h-4 w-4" />
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="glass sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200/70 px-5 py-3 md:px-8">
          <div className="lg:hidden">
            <Logo href="/" />
          </div>
          <span className="hidden rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 md:inline-flex">Demo · fictional data</span>
          <div className="ml-auto flex items-center gap-2">
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotice((v) => !v)}
                className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100"
                aria-label="Notifications"
                aria-expanded={notice}
              >
                <Icon name="bell" />
                <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-accent-coral ring-2 ring-white" />
              </button>
              {notice && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white p-2 shadow-lift ring-1 ring-slate-200">
                  {[
                    ["check", "Appointment confirmed", "UHC-24-1042 · Tomorrow 10:20 AM"],
                    ["file", "New prescription available", "From Dr. Ananya Rao"],
                    ["clock", "Request awaiting confirmation", "UHC-24-1047"],
                  ].map(([icon, t, s]) => (
                    <div key={t} className="flex gap-3 rounded-xl p-3 hover:bg-slate-50">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-brand-blue">
                        <Icon name={icon as IconName} className="h-4 w-4" />
                      </span>
                      <span className="text-sm">
                        <strong className="block text-ink">{t}</strong>
                        <span className="text-xs text-slate-500">{s}</span>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <Avatar initials={user.initials} tone={user.tone} size="sm" className="lg:hidden" />
          </div>
        </header>

        <main id="main" className="flex-1 px-5 pt-6 pb-28 md:px-8 lg:pb-10">
          {children}
        </main>

        {/* Mobile tab bar */}
        <nav aria-label={`${area} (mobile)`} className="glass fixed inset-x-0 bottom-0 z-30 grid border-t border-slate-200 lg:hidden" style={{ gridTemplateColumns: `repeat(${nav.length}, minmax(0, 1fr))` }}>
          {nav.map((item) => {
            const on = isActive(item.href);
            return (
              <Link key={item.href} href={item.href} aria-current={on ? "page" : undefined} className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold ${on ? "text-brand-blue" : "text-slate-500"}`}>
                <Icon name={item.icon} className="h-5 w-5" />
                {item.label.split(" ")[0]}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

/** Page heading used inside portal pages. */
export function PortalHeading({ title, subtitle, action }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="text-3xl font-extrabold text-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-slate-600">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/** White rounded panel. */
export function Panel({ title, action, children, className = "" }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl bg-white p-5 shadow-soft ring-1 ring-slate-200/70 md:p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-lg font-bold text-ink">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
