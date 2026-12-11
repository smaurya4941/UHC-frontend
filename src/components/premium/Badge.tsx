import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import type { AppointmentStatus, Mode, PaymentStatus } from "@/lib/demo/data";

const TONE = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  amber: "bg-amber-50 text-amber-800 ring-amber-200",
  blue: "bg-sky-50 text-blue-700 ring-sky-200",
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
  slate: "bg-slate-100 text-slate-700 ring-slate-200",
  red: "bg-rose-50 text-rose-700 ring-rose-200",
} as const;

export function Pill({ tone = "slate", icon, children, className = "" }: { tone?: keyof typeof TONE; icon?: IconName; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${TONE[tone]} ${className}`}>
      {icon && <Icon name={icon} className="h-3.5 w-3.5" strokeWidth={2.2} />}
      {children}
    </span>
  );
}

const STATUS: Record<AppointmentStatus | "in_progress", [keyof typeof TONE, string]> = {
  pending_confirmation: ["amber", "Awaiting confirmation"],
  confirmed: ["green", "Confirmed"],
  in_progress: ["violet", "In consultation"],
  completed: ["blue", "Completed"],
  cancelled: ["slate", "Cancelled"],
  expired: ["slate", "Expired"],
};

export function StatusBadge({ status }: { status: AppointmentStatus | "in_progress" }) {
  const [tone, label] = STATUS[status];
  return <Pill tone={tone}>{label}</Pill>;
}

const PAYMENT: Record<PaymentStatus, [keyof typeof TONE, string]> = {
  unpaid: ["amber", "Unpaid"],
  paid: ["green", "Paid"],
  not_required: ["slate", "No payment"],
};

export function PaymentBadge({ payment }: { payment: PaymentStatus }) {
  const [tone, label] = PAYMENT[payment];
  return (
    <Pill tone={tone} icon="rupee">
      {label}
    </Pill>
  );
}

export function ModeBadge({ mode }: { mode: Mode }) {
  return mode === "online" ? (
    <Pill tone="violet" icon="video">
      Online
    </Pill>
  ) : (
    <Pill tone="blue" icon="building">
      In-clinic
    </Pill>
  );
}
