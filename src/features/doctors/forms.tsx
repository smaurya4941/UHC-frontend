"use client";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { api, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
export function useRemote<T>(
  path: string,
  revision = 0,
): { data?: T; error?: string } {
  const [result, setResult] = useState<{
    path: string;
    revision: number;
    data?: T;
    error?: string;
  }>();
  useEffect(() => {
    const c = new AbortController();
    api<T>("/api/v1/" + path, { signal: c.signal, cache: "no-store" })
      .then((data) => setResult({ path, revision, data }))
      .catch((e) => {
        if (!c.signal.aborted) setResult({ path, revision, error: e.message });
      });
    return () => c.abort();
  }, [path, revision]);
  return result?.path === path && result.revision === revision ? result : {};
}
export function ActionForm({
  title,
  submit,
  children,
  run,
  disabled,
  confirm,
}: {
  title?: string;
  submit: string;
  children?: ReactNode;
  run: (form: FormData) => Promise<unknown>;
  disabled?: boolean;
  confirm?: string;
}) {
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [error, setError] = useState("");
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || (confirm && !window.confirm(confirm))) return;
    const body = new FormData(e.currentTarget);
    setBusy(true);
    setMessage("");
    setError("");
    try {
      await run(body);
      setMessage("Saved.");
    } catch (e) {
      setError(
        e instanceof ApiError
          ? [e.message, ...Object.values(e.errors).flat()].join(" ")
          : "Could not save. Please retry.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      onSubmit={send}
      className="space-y-3 rounded-xl border border-slate-200 bg-white p-5"
    >
      {title && <h2 className="text-lg font-bold">{title}</h2>}
      {children}
      {error && <Alert tone="error">{error}</Alert>}
      {message && <p role="status">{message}</p>}
      <Button disabled={disabled} loading={busy}>
        {submit}
      </Button>
    </form>
  );
}
export const value = (form: FormData, name: string) =>
  String(form.get(name) ?? "");
export const write = (path: string, body: unknown, method = "POST") =>
  api("/api/v1/" + path, { method, body });
export function LoadState({ error }: { error?: string }) {
  return (
    <p role="status">
      {error ?? "Loading…"}{" "}
      {error && (
        <button className="underline" onClick={() => window.location.reload()}>
          Retry
        </button>
      )}
    </p>
  );
}
