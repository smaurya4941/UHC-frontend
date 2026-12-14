"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { post, useQuery } from "@/features/appointments/api";
import { dateShort, time } from "@/features/appointments/format";
import type { AppNotification, NotificationPage } from "@/features/consultation/types";

/** Bell with the unread count in the app header. Polls once a minute while the tab is visible. */
export function NotificationBell({ allHref }: { allHref: string }) {
  const router = useRouter();
  const q = useQuery<NotificationPage>("/notifications?per_page=8", { pollMs: 60_000 });
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const unread = q.data?.meta.unread ?? 0;

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  async function openItem(n: AppNotification) {
    setOpen(false);
    if (!n.read) await post(`/notifications/${n.id}/read`, {}).catch(() => undefined);
    q.reload();
    if (n.link) router.push(n.link);
  }
  async function readAll() {
    await post("/notifications/read-all", {}).catch(() => undefined);
    q.reload();
  }

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
        className="relative inline-flex h-11 w-11 items-center justify-center rounded-lg text-brand-navy hover:bg-slate-100"
      >
        <Icon name="bell" className="h-5 w-5" />
        {unread > 0 && (
          <span aria-hidden="true" className="absolute top-1.5 right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-700 px-1 text-[11px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div id={panelId} className="absolute right-0 z-30 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-lg bg-white shadow-lift ring-1 ring-slate-200">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <p className="font-bold text-brand-navy">Notifications</p>
            {unread > 0 && (
              <button type="button" onClick={() => void readAll()} className="text-sm font-semibold text-brand-blue hover:underline">
                Mark all read
              </button>
            )}
          </div>
          {q.error ? (
            <p className="p-4 text-sm text-slate-600">Notifications could not be loaded.</p>
          ) : !q.data ? (
            <p className="p-4 text-sm text-slate-600">Loading…</p>
          ) : q.data.data.length === 0 ? (
            <p className="p-4 text-sm text-slate-600">Nothing new. You are all caught up.</p>
          ) : (
            <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
              {q.data.data.map((n) => (
                <li key={n.id}>
                  <button type="button" onClick={() => void openItem(n)} className={`block w-full px-4 py-3 text-left hover:bg-slate-50 ${n.read ? "" : "bg-sky-50/60"}`}>
                    <span className="flex items-start gap-2">
                      {!n.read && <span aria-label="Unread" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-blue" />}
                      <span className="min-w-0">
                        <strong className="block text-sm text-brand-navy">{n.title}</strong>
                        <span className="block text-sm text-slate-700">{n.body}</span>
                        <span className="mt-0.5 block text-xs text-slate-500">
                          {dateShort(n.created_at)}, {time(n.created_at)}
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <Link href={allHref} onClick={() => setOpen(false)} className="block border-t border-slate-100 px-4 py-3 text-center text-sm font-semibold text-brand-blue hover:bg-slate-50">
            See all notifications
          </Link>
        </div>
      )}
    </div>
  );
}
