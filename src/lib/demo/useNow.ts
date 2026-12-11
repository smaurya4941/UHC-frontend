"use client";

import { useSyncExternalStore } from "react";

/**
 * Current time for client components, read only in the browser.
 * The server render (and Cache Components prerender) sees null, so components show a
 * skeleton first and fill in dates after hydration: no hydration mismatch, no
 * "new Date() during prerender" error.
 */
let loadedAt: number | undefined;
const subscribe = () => () => {};
const getSnapshot = () => (loadedAt ??= Date.now());
const getServerSnapshot = () => null;

export function useNow(): number | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
