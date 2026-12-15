"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { api, API_BASE, ApiError, type Resource } from "@/lib/api";

/** A fresh random key for one user intention (one booking attempt, one click on "Confirm"). */
export function newKey(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `k-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/**
 * POST with an Idempotency-Key header (required by every appointment mutation).
 * Reuse the same key when RETRYING the same request, so a lost response cannot create a second booking.
 */
export async function post<T>(path: string, body: unknown, key: string = newKey()): Promise<T> {
  const res = await api<Resource<T>>(`${API_BASE}${path}`, { method: "POST", body: body ?? {}, headers: { "Idempotency-Key": key } });
  return res.data;
}

export async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  return api<T>(`${API_BASE}${path}`, { signal, cache: "no-store" });
}

/** One short sentence for any error. Business errors already carry a patient-friendly message from the API. */
export function errorText(error: unknown, fallback = "Something went wrong. Please try again."): string {
  if (error instanceof ApiError) {
    if (error.status === 429) return "Too many attempts. Please wait a minute and try again.";
    if (error.status === 0 || error.code === "NETWORK_ERROR") return "Could not reach the server. Check your connection and try again.";
    return error.message || fallback;
  }
  return fallback;
}

type Query<T> = { data?: T; error?: unknown; loading: boolean; reload: () => void; /** When the shown data arrived (ms), for "Updated …" text. */ updatedAt?: number };

/**
 * GET a path, with loading/error state, manual reload and optional polling.
 * `path = null` waits (nothing is fetched). Stale responses from a previous path are ignored.
 */
export function useQuery<T>(path: string | null, options: { pollMs?: number } = {}): Query<T> {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{ key: string; data?: T; error?: unknown; at?: number }>();
  const key = path === null ? null : `${path}#${revision}`;
  const { pollMs } = options;

  useEffect(() => {
    if (path === null || key === null) return;
    const controller = new AbortController();
    get<T>(path, controller.signal)
      .then((data) => setResult({ key, data, at: Date.now() }))
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ key, error });
      });
    return () => controller.abort();
  }, [path, key]);

  useEffect(() => {
    if (!pollMs || path === null) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") setRevision((n) => n + 1);
    }, pollMs);
    return () => window.clearInterval(timer);
  }, [pollMs, path]);

  const reload = useCallback(() => setRevision((n) => n + 1), []);
  // While a refetch of the SAME path is running keep showing the old data (no flicker); a new path shows loading.
  const samePath = result !== undefined && path !== null && result.key.startsWith(`${path}#`);
  return {
    data: samePath ? result.data : undefined,
    error: samePath ? result.error : undefined,
    loading: path !== null && !(result && result.key === key) && !(samePath && (result.data !== undefined || result.error !== undefined)),
    reload,
    updatedAt: samePath ? result.at : undefined,
  };
}

/** Browser clock that ticks every `everyMs` (null on the server and first paint, so nothing mismatches). */
export function useClock(everyMs = 30_000): number | null {
  const subscribe = useCallback(
    (notify: () => void) => {
      const timer = window.setInterval(notify, everyMs);
      return () => window.clearInterval(timer);
    },
    [everyMs],
  );
  return useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / everyMs) * everyMs,
    () => null,
  );
}

export type SiteInfo = { contact_phone: string; address: string; booking: import("./types").BookingPolicy };

let siteCache: Promise<SiteInfo | null> | null = null;

/** Public contact details and booking policy numbers (site-info), fetched once per page load. Null until loaded. */
export function useSiteInfo(): SiteInfo | null {
  const [site, setSite] = useState<SiteInfo | null>(null);
  useEffect(() => {
    let live = true;
    siteCache ??= get<{ data: SiteInfo }>("/site-info")
      .then((res) => res.data)
      .catch(() => {
        siteCache = null;
        return null;
      });
    void siteCache.then((value) => live && setSite(value));
    return () => {
      live = false;
    };
  }, []);
  return site;
}
