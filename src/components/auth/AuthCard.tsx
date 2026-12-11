import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { Avatar } from "@/components/premium/Avatar";

const POINTS = [
  { icon: "shield", text: "Verified doctors only" },
  { icon: "video", text: "Online or in-clinic consultations" },
  { icon: "lock", text: "Your health details stay private" },
] as const;

/** Split-screen auth layout: brand panel on large screens, form card everywhere. */
export function AuthCard({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="bg-mesh px-4 py-10 md:py-16">
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-lift ring-1 ring-slate-200/70 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <aside className="relative hidden overflow-hidden bg-vibrant-gradient p-10 text-white lg:flex lg:flex-col">
          <div className="absolute inset-0 bg-dots opacity-20" />
          <div className="absolute -right-16 -bottom-16 h-64 w-64 rounded-full bg-white/10" />
          <p className="relative font-display text-sm font-bold tracking-wider text-blue-100 uppercase">Unified Health Clinics</p>
          <h2 className="relative mt-4 text-4xl leading-tight font-extrabold">Complete care, connected.</h2>
          <ul className="relative mt-8 space-y-4">
            {POINTS.map((p) => (
              <li key={p.text} className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
                  <Icon name={p.icon} className="h-5 w-5" />
                </span>
                <span className="font-medium">{p.text}</span>
              </li>
            ))}
          </ul>
          <div className="glass relative mt-auto rounded-2xl p-4 text-ink shadow-lift">
            <div className="flex items-center gap-3">
              <Avatar initials="AR" tone="blue" size="sm" />
              <div className="text-sm">
                <p className="font-bold">Dr. Ananya Rao</p>
                <p className="text-xs text-slate-500">Next available · Tomorrow 10:20 AM</p>
              </div>
              <span className="ml-auto rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">Verified</span>
            </div>
          </div>
        </aside>

        <div className="p-6 sm:p-10">
          <h1 className="text-3xl font-extrabold text-ink">{title}</h1>
          {subtitle && <p className="mt-2 text-slate-600">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 border-t border-slate-100 pt-6 text-center text-sm text-slate-600">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
