"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { api, ApiError } from "@/lib/api";

export function ResetPasswordForm() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token") ?? "";
  const email = params.get("email") ?? "";

  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<ApiError | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!token || !email) {
    return <Alert tone="error">This reset link is incomplete. Please request a new one.</Alert>;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await api("/api/v1/auth/reset-password", {
        method: "POST",
        body: { token, email, password, password_confirmation: confirmation },
      });
      router.replace("/login?reset=1");
    } catch (err) {
      setError(err instanceof ApiError ? err : new ApiError(0, "Could not reach the server. Please try again."));
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {error?.field("email") && <Alert tone="error">{error.field("email")}</Alert>}
      {error && Object.keys(error.errors).length === 0 && <Alert tone="error">{error.message}</Alert>}
      <p className="text-sm text-slate-600">
        Resetting password for <strong>{email}</strong>
      </p>
      <Field
        label="New password"
        type="password"
        autoComplete="new-password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={error?.field("password")}
        hint="At least 8 characters with upper and lower case letters and a number"
      />
      <Field label="Confirm new password" type="password" autoComplete="new-password" required value={confirmation} onChange={(e) => setConfirmation(e.target.value)} />
      <Button type="submit" size="lg" className="w-full" loading={submitting}>
        Reset password
      </Button>
    </form>
  );
}
