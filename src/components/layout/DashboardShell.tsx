"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { Alert } from "@/components/ui/Alert";
import { PageLoader } from "@/components/ui/Spinner";
import { useAuth } from "@/lib/auth";
import { ButtonLink } from "@/components/ui/Button";
import { NotificationBell } from "@/features/notifications/NotificationBell";
import { DASHBOARD_PATH, hasRole } from "@/lib/roles";
import type { Role } from "@/lib/types";

export type NavItem = { href: string; label: string };

type Props = {
  /** Roles allowed into this area. The API enforces the same rule; this only controls what is displayed. */
  roles: Role[];
  title: string;
  nav: NavItem[];
  children: ReactNode;
};

export function DashboardShell({ roles, title, nav, children }: Props) {
  const { user, status, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (status === "guest") {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [status, router, pathname]);

  if (status !== "authenticated" || !user) {
    return <PageLoader label="Checking your session…" />;
  }

  if (!hasRole(user, ...roles)) {
    return (
      <div className="mx-auto max-w-lg p-8">
        <Alert tone="error" title="Access denied">
          Your account doesn&apos;t have access to this area.{" "}
          <Link className="underline" href={user.primary_role ? DASHBOARD_PATH[user.primary_role] : "/"}>
            Go to your dashboard
          </Link>
        </Alert>
      </div>
    );
  }

  // Privileged user without two-step verification: only the account page works (API: 403 MFA_SETUP_REQUIRED).
  const accountHref = `${nav[0].href}/account`;
  const blockedByMfa = user.mfa.setup_required && pathname !== accountHref;

  // Other areas this user may switch to (e.g. owner who is both Doctor and Admin).
  const otherAreas = user.roles.filter((r) => !roles.includes(r));

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  const navList = (
    <ul className="flex flex-col gap-1">
      {nav.map((item) => {
        const active = pathname === item.href || (item.href !== nav[0].href && pathname.startsWith(item.href));
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={() => setMenuOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`block rounded-md px-3 py-2.5 text-sm font-semibold ${
                active ? "bg-surface text-brand-blue ring-1 ring-slate-200" : "text-brand-navy hover:bg-surface"
              }`}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="flex min-h-screen bg-surface">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 overflow-y-auto border-r border-slate-200 bg-white p-4 lg:block">
        <Logo />
        <p className="mt-6 mb-2 px-3 text-xs font-semibold tracking-wide text-slate-500 uppercase">{title}</p>
        <nav aria-label={`${title} navigation`}>{navList}</nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg hover:bg-slate-100 lg:hidden"
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
            <span className="font-semibold text-brand-navy lg:hidden">{title}</span>
          </div>

          <div className="flex items-center gap-3 text-sm">
            {otherAreas.map((r) => (
              <Link key={r} href={DASHBOARD_PATH[r]} className="hidden rounded-md border border-slate-300 px-2 py-1 text-slate-700 hover:bg-slate-50 sm:inline">
                Switch to {r}
              </Link>
            ))}
            {!blockedByMfa && <NotificationBell allHref={`${nav[0].href}/notifications`} />}
            <span className="hidden text-slate-700 sm:inline">{user.name}</span>
            <button type="button" onClick={handleLogout} className="rounded-md px-3 py-2 font-medium text-brand-blue hover:bg-blue-50">
              Log out
            </button>
          </div>
        </header>

        {menuOpen && (
          <nav aria-label={`${title} navigation`} className="border-b border-slate-200 bg-white p-3 lg:hidden">
            {navList}
          </nav>
        )}

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 md:p-6">
          {blockedByMfa ? (
            <div className="mx-auto max-w-xl space-y-4">
              <Alert tone="warning" title="Set up two-step verification to continue">
                Your account can access patient and clinic information, so UHC needs a second step at sign-in: a
                6-digit code from an authenticator app on your phone. It takes about two minutes.
              </Alert>
              <ButtonLink href={`${accountHref}#security`}>Set it up now</ButtonLink>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
