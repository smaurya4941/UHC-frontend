"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useAuth } from "@/lib/auth";
import { homePathFor } from "@/lib/roles";

const NAV = [
  { href: "/consult", label: "Consult a Doctor" },
  { href: "/clinics", label: "Find a Clinic" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function PublicHeader() {
  const { user, status } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const signedIn = status === "authenticated" && user;
  const plainHeader = pathname === "/" || pathname === "/consult" || pathname === "/clinics";
  const under = (href: string) => pathname === href || pathname.startsWith(href + "/");
  // The doctor directory and profiles belong to the "Consult a Doctor" section.
  const active = (href: string) => under(href) || (href === "/consult" && under("/doctors"));

  return (
    <header className={`sticky top-0 z-40 border-b border-slate-200/70 ${plainHeader ? "bg-white" : "glass"}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-2.5 md:px-8">
        <Logo />

        <nav aria-label="Main" className={`hidden items-center gap-1 lg:flex ${plainHeader ? "" : "rounded-full bg-slate-100/80 p-1"}`}>
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active(item.href) ? "page" : undefined}
              className={`px-4 py-2 text-sm font-semibold transition-colors ${
                plainHeader ? "rounded-md hover:bg-surface" : "rounded-full"
              } ${
                active(item.href)
                  ? plainHeader ? "bg-surface text-brand-blue" : "bg-white text-brand-blue shadow-soft"
                  : "text-slate-600 hover:text-brand-navy"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {signedIn ? (
            <ButtonLink href={homePathFor(user)} variant="secondary">
              My dashboard
            </ButtonLink>
          ) : (
            <>
              <ButtonLink href="/login" variant="ghost">
                Log in
              </ButtonLink>
              <ButtonLink href="/doctors" variant={plainHeader ? "secondary" : "primary"}>
                Book a consultation
                <Icon name="arrowRight" className="h-4 w-4" />
              </ButtonLink>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-brand-navy hover:bg-slate-100 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <Icon name={open ? "x" : "menu"} className="h-6 w-6" />
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-slate-200 bg-white px-5 py-4 lg:hidden">
          <ul className="flex flex-col gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`block rounded-xl px-3 py-3 font-semibold ${active(item.href) ? "bg-blue-50 text-brand-blue" : "text-brand-navy hover:bg-slate-50"}`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {signedIn ? (
              <ButtonLink href={homePathFor(user)} className="col-span-2" onClick={() => setOpen(false)}>
                My dashboard
              </ButtonLink>
            ) : (
              <>
                <ButtonLink href="/login" variant="secondary" onClick={() => setOpen(false)}>
                  Log in
                </ButtonLink>
                <ButtonLink href="/register" variant={plainHeader ? "secondary" : "primary"} onClick={() => setOpen(false)}>
                  Register
                </ButtonLink>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
