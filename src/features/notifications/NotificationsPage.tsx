"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { post, useQuery } from "@/features/appointments/api";
import { dateShort, time } from "@/features/appointments/format";
import { ErrorBlock, LoadingBlock, PageHeading, Pager, Tabs } from "@/features/appointments/ui";
import { consultationError } from "@/features/consultation/api";
import type { AppNotification, NotificationPage } from "@/features/consultation/types";

const PER_PAGE = 20;

/** Full list of the signed-in user's notifications. Same page for every role (the shell around it differs). */
export function NotificationsPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [page, setPage] = useState(1);
  const q = useQuery<NotificationPage>(`/notifications?per_page=${PER_PAGE}&page=${page}${filter === "unread" ? "&unread=1" : ""}`);
  const [error, setError] = useState<unknown>(null);
  const unread = q.data?.meta.unread ?? 0;

  async function open(n: AppNotification) {
    try {
      if (!n.read) await post(`/notifications/${n.id}/read`, {});
      if (n.link) router.push(n.link);
      else q.reload();
    } catch (e) {
      setError(e);
    }
  }
  async function readAll() {
    try {
      await post("/notifications/read-all", {});
      q.reload();
    } catch (e) {
      setError(e);
    }
  }

  return (
    <div>
      <PageHeading
        title="Notifications"
        subtitle="Updates about your appointments and records. They never contain video links or medical details."
        action={
          unread > 0 ? (
            <button type="button" onClick={() => void readAll()} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 font-semibold text-brand-navy hover:border-brand-blue">
              <Icon name="check" className="h-4 w-4" /> Mark all as read
            </button>
          ) : undefined
        }
      />
      <div className="mb-4">
        <Tabs
          label="Filter notifications"
          value={filter}
          onChange={(v) => {
            setFilter(v);
            setPage(1);
          }}
          tabs={[
            { key: "all", label: "All" },
            { key: "unread", label: "Unread", count: unread },
          ]}
        />
      </div>
      {error != null && <p role="alert" className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-800">{consultationError(error)}</p>}
      {q.error ? (
        <ErrorBlock message={consultationError(q.error)} onRetry={q.reload} />
      ) : !q.data ? (
        <LoadingBlock label="Loading notifications…" />
      ) : q.data.data.length === 0 ? (
        <div className="rounded-lg bg-white p-8 text-center text-slate-600 ring-1 ring-slate-200/70">{filter === "unread" ? "No unread notifications." : "No notifications yet."}</div>
      ) : (
        <>
          <ul className="divide-y divide-slate-100 overflow-hidden rounded-lg bg-white ring-1 ring-slate-200/70">
            {q.data.data.map((n) => (
              <li key={n.id}>
                <button type="button" onClick={() => void open(n)} className={`flex w-full items-start gap-3 px-5 py-4 text-left hover:bg-slate-50 ${n.read ? "" : "bg-sky-50/60"}`}>
                  <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-brand-blue"}`} aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <strong className="block text-brand-navy">
                      {n.title}
                      {!n.read && <span className="sr-only"> (unread)</span>}
                    </strong>
                    <span className="block text-sm text-slate-700">{n.body}</span>
                  </span>
                  <span className="shrink-0 text-xs text-slate-500">
                    {dateShort(n.created_at)}, {time(n.created_at)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <Pager page={q.data.meta.page} perPage={q.data.meta.per_page} total={q.data.meta.total} onPage={setPage} />
          </div>
        </>
      )}
    </div>
  );
}
