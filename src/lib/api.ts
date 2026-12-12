/**
 * Browser-side API client for the Laravel backend.
 *
 * - Same-origin requests (/api/* is proxied by Next.js), so the session cookie is sent automatically.
 * - Laravel's CSRF protection: we fetch /sanctum/csrf-cookie once, then echo the XSRF-TOKEN cookie
 *   back in the X-XSRF-TOKEN header on every state-changing request.
 * - Every endpoint lives under /api/v1 (API_BASE).
 * - Errors arrive in one envelope (docs/reference/api-reference.md §Errors):
 *     {"error": {"code": "VALIDATION_FAILED", "message": "...", "fields": {...}, "request_id": "..."}}
 *   and are normalised into ApiError so forms can show field messages and branch on `code`.
 */

export const API_BASE = "/api/v1";

export type FieldErrors = Record<string, string[]>;

export class ApiError extends Error {
  readonly status: number;
  readonly errors: FieldErrors;
  /** Machine-readable code, e.g. "MFA_SETUP_REQUIRED", "VALIDATION_FAILED", "NETWORK_ERROR". */
  readonly code: string;
  /** Correlation id: quote it when reporting a problem (matches the server logs). */
  readonly requestId: string | null;
  readonly details: Record<string, unknown>;

  constructor(
    status: number,
    message: string,
    errors: FieldErrors = {},
    code = "NETWORK_ERROR",
    requestId: string | null = null,
    details: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
    this.code = code;
    this.requestId = requestId;
    this.details = details;
  }

  /** First message for a field, handy for <Field error=...>. */
  field(name: string): string | undefined {
    return this.errors[name]?.[0];
  }
}

const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.split("; ").find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : null;
}

let csrfPromise: Promise<void> | null = null;

async function ensureCsrfCookie(force = false): Promise<void> {
  if (!force && readCookie("XSRF-TOKEN")) return;
  csrfPromise ??= fetch("/sanctum/csrf-cookie", { credentials: "same-origin" }).then(() => {
    csrfPromise = null;
  });
  return csrfPromise;
}

type RequestOptions = Omit<RequestInit, "body"> & { body?: unknown; retryOnCsrf?: boolean };

export async function api<T = unknown>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = (options.method ?? "GET").toUpperCase();
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;

  if (UNSAFE_METHODS.has(method)) {
    await ensureCsrfCookie();
  }

  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  headers.set("X-Requested-With", "XMLHttpRequest");
  if (options.body !== undefined && !isFormData) headers.set("Content-Type", "application/json");
  const xsrf = readCookie("XSRF-TOKEN");
  if (xsrf) headers.set("X-XSRF-TOKEN", xsrf);

  const relative = path.startsWith("/") ? path : `/${path}`;
  const url = typeof window === "undefined" ? (process.env.BACKEND_URL ?? "http://localhost:8000").replace(/\/$/, "") + relative : relative;
  const response = await fetch(url, {
    ...options,
    method,
    headers,
    credentials: "same-origin",
    body:
      options.body === undefined
        ? undefined
        : isFormData
          ? (options.body as FormData)
          : JSON.stringify(options.body),
  });

  // 419 = CSRF token mismatch (e.g. session expired). Refresh the cookie and retry once.
  if (response.status === 419 && options.retryOnCsrf !== false) {
    await ensureCsrfCookie(true);
    return api<T>(path, { ...options, retryOnCsrf: false });
  }

  if (response.status === 204) return undefined as T;

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const err = data && typeof data === "object" && data.error && typeof data.error === "object" ? data.error : null;
    const message =
      (err && typeof err.message === "string" && err.message) ||
      (response.status >= 500 ? "Something went wrong. Please try again." : "Request failed.");
    throw new ApiError(
      response.status,
      message,
      (err && err.fields) || {},
      (err && typeof err.code === "string" && err.code) || `HTTP_${response.status}`,
      (err && err.request_id) || response.headers.get("X-Request-Id"),
      (err && err.details) || {},
    );
  }

  return data as T;
}

/** Laravel resources wrap single objects in { data: ... }. */
export type Resource<T> = { data: T; message?: string };
/** List envelope from Phase 4 §11: {data: [], meta: {page, per_page, total}}. */
export type Paginated<T> = {
  data: T[];
  meta: { page: number; per_page: number; total: number };
};
