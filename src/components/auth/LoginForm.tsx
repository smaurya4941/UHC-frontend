"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field } from "@/components/ui/Field";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { homePathFor, safeNextPath } from "@/lib/roles";
import type { User } from "@/lib/types";

const networkError = () => new ApiError(0, "Could not reach the server. Please try again.");

/**
 * Two steps when the account has two-step verification:
 *   1. email + password  →  API answers {mfa_required: true}
 *   2. 6-digit code from the authenticator app (or a recovery code)
 */
export function LoginForm() {
  const { login, completeMfa } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNextPath(params.get("next"));

  const [step, setStep] = useState<"password" | "mfa">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [code, setCode] = useState("");
  const [useRecovery, setUseRecovery] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function goHome(user: User) {
    // A privileged user who still has to set up MFA goes to their account page, not ?next=.
    router.replace(user.mfa.setup_required ? homePathFor(user) : (next ?? homePathFor(user)));
  }

  async function onPasswordSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const result = await login(email, password, remember);
      if (result.kind === "signed_in") {
        goHome(result.user);
        return;
      }
      setPassword("");
      setStep("mfa");
    } catch (err) {
      setError(err instanceof ApiError ? err : networkError());
    }
    setSubmitting(false);
  }

  async function onMfaSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      goHome(await completeMfa(useRecovery ? { recovery_code: code } : { code }));
      return;
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : networkError();
      if (apiErr.code === "MFA_CHALLENGE_EXPIRED") {
        setStep("password");
        setCode("");
      }
      setError(apiErr);
    }
    setSubmitting(false);
  }

  if (step === "mfa") {
    const fieldError = error?.field(useRecovery ? "recovery_code" : "code");
    return (
      <form onSubmit={onMfaSubmit} noValidate className="space-y-4">
        <Alert tone="info" title="Two-step verification">
          {useRecovery
            ? "Enter one of the recovery codes you saved when you set up two-step verification. Each code works once."
            : "Open your authenticator app and enter the 6-digit code for UHC."}
        </Alert>
        {error && !fieldError && <Alert tone="error">{error.message}</Alert>}

        <Field
          key={useRecovery ? "recovery" : "totp"}
          label={useRecovery ? "Recovery code" : "6-digit code"}
          autoComplete="one-time-code"
          inputMode={useRecovery ? "text" : "numeric"}
          maxLength={useRecovery ? 11 : 6}
          placeholder={useRecovery ? "XXXXX-XXXXX" : "123456"}
          required
          autoFocus
          value={code}
          onChange={(e) => setCode(e.target.value)}
          error={fieldError}
        />

        <Button type="submit" size="lg" className="w-full" loading={submitting}>
          Verify and sign in
        </Button>

        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <button
            type="button"
            className="font-medium text-brand-blue hover:underline"
            onClick={() => {
              setUseRecovery((v) => !v);
              setCode("");
              setError(null);
            }}
          >
            {useRecovery ? "Use the authenticator app instead" : "Lost your phone? Use a recovery code"}
          </button>
          <button
            type="button"
            className="text-slate-600 hover:underline"
            onClick={() => {
              setStep("password");
              setCode("");
              setError(null);
            }}
          >
            Back
          </button>
        </div>
      </form>
    );
  }

  const formMessage = error && !error.field("email") && !error.field("password") ? error.message : null;

  return (
    <form onSubmit={onPasswordSubmit} noValidate className="space-y-4">
      {params.get("reset") === "1" && <Alert tone="success">Password reset. Please log in with your new password.</Alert>}
      {formMessage && <Alert tone="error">{formMessage}</Alert>}

      <Field label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} error={error?.field("email")} />
      <Field
        label="Password"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={error?.field("password")}
      />

      <div className="flex items-center justify-between">
        <Checkbox label="Keep me logged in" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
        <Link href="/forgot-password" className="text-sm font-medium text-brand-blue hover:underline">
          Forgot password?
        </Link>
      </div>

      <Button type="submit" size="lg" className="w-full" loading={submitting}>
        Log in
      </Button>
    </form>
  );
}
