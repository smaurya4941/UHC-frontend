"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export function EmailVerificationNotice() {
  const { user } = useAuth();
  const [message, setMessage] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  if (!user || user.email_verification_required === false || user.email_verified) return null;

  async function resend() {
    setSending(true);
    try {
      const res = await api<{ message: string }>("/api/v1/auth/email/verification-notification", { method: "POST" });
      setMessage(res.message);
    } catch (err) {
      setMessage(err instanceof ApiError && err.status === 429 ? "Please wait a minute before requesting another link." : "Could not send the email. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <Alert tone="warning" title="Please verify your email">
      <p>Verify {user.email} before booking. Request a new link if you need one.</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <Button type="button" variant="secondary" onClick={resend} loading={sending}>
          Resend link
        </Button>
        {message && <span>{message}</span>}
      </div>
    </Alert>
  );
}
