"use client";

import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { api, ApiError } from "@/lib/api";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await api<{ message: string }>("/api/v1/auth/forgot-password", { method: "POST", body: { email } });
      setSent(res.message);
    } catch (err) {
      setError(err instanceof ApiError ? err : new ApiError(0, "Could not reach the server. Please try again."));
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) return <Alert tone="success">{sent}</Alert>;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {error && !error.field("email") && <Alert tone="error">{error.message}</Alert>}
      <Field label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} error={error?.field("email")} />
      <Button type="submit" size="lg" className="w-full" loading={submitting}>
        Send reset link
      </Button>
    </form>
  );
}
