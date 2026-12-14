"use client";

import { api, API_BASE, ApiError } from "@/lib/api";
import { errorText } from "@/features/appointments/api";

/** Plain-language messages for the Phase 8 error codes; everything else falls back to the API's own message. */
const MESSAGES: Record<string, string> = {
  NOT_ONLINE: "Only online consultations have a video link.",
  NO_MEETING_LINK: "Add the video link first.",
  INVALID_EXTENSION: "Extend the link by 1 to 60 minutes.",
  INVALID_FILE: "Upload a PDF, JPEG or PNG file up to 5 MB.",
  PAYMENT_ALREADY_RECORDED: "A payment is already recorded for this appointment.",
  PAYMENT_NOT_PAID: "There is no current payment to correct. The page has been refreshed.",
  PAYMENT_NOT_REQUIRED: "This consultation has no fee, so no payment is recorded.",
  REAUTH_FAILED: "Your password was not correct.",
};

export function consultationError(error: unknown): string {
  if (error instanceof ApiError && MESSAGES[error.code] && !error.field("url") && !error.field("file")) return MESSAGES[error.code];
  return errorText(error);
}

/** First field message the API returned for one of these fields, if any. */
export function fieldMessage(error: unknown, ...names: string[]): string | undefined {
  if (!(error instanceof ApiError)) return undefined;
  for (const name of names) if (error.field(name)) return error.field(name);
  return undefined;
}

/** PUT JSON (the meeting link). The URL is only ever sent, never stored by the client. */
export async function put<T>(path: string, body: unknown): Promise<T> {
  const res = await api<{ data: T }>(`${API_BASE}${path}`, { method: "PUT", body });
  return res.data;
}

/** Multipart upload (prescriptions). The browser sets the multipart boundary itself. */
export async function upload<T>(path: string, form: FormData): Promise<T> {
  const res = await api<{ data: T }>(`${API_BASE}${path}`, { method: "POST", body: form });
  return res.data;
}

/** Authenticated download through the same-origin proxy, saved as a file (never rendered in the page). */
export async function downloadFile(path: string, fallbackName: string): Promise<void> {
  const response = await fetch(`${API_BASE}${path}`, { credentials: "same-origin", headers: { "X-Requested-With": "XMLHttpRequest" } });
  if (!response.ok) throw new ApiError(response.status, response.status === 404 ? "That file is no longer available." : "The file could not be downloaded.", {}, `HTTP_${response.status}`);
  const disposition = response.headers.get("Content-Disposition") ?? "";
  const name = /filename="?([^";]+)"?/i.exec(disposition)?.[1] ?? fallbackName;
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
