"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { ButtonLink } from "@/components/ui/Button";
import { PageLoader } from "@/components/ui/Spinner";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

const VERIFY_PREFIX = "/api/v1/auth/email/verify/";

type Result = { kind: "ok" | "error"; message: string };

/**
 * The email link is /verify-email?u=<signed backend path>. We only ever call a path under
 * /api/v1/auth/email/verify/, never an arbitrary URL from the query string.
 */
export function VerifyEmail() {
  const params = useSearchParams();
  const { refresh } = useAuth();
  const path = params.get("u") ?? "";
  const isValidLink = path.startsWith(VERIFY_PREFIX) && !path.includes("..");
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!isValidLink) return;
    let cancelled = false;

    api<{ message: string }>(path)
      .then(async (res) => {
        if (cancelled) return;
        setResult({ kind: "ok", message: res.message });
        await refresh();
      })
      .catch((err) => {
        if (cancelled) return;
        setResult({
          kind: "error",
          message:
            err instanceof ApiError && err.status === 403
              ? "This verification link is invalid or has expired. Log in and request a new one from your dashboard."
              : "We couldn't verify your email right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [isValidLink, path, refresh]);

  const shown: Result | null = isValidLink ? result : { kind: "error", message: "This verification link is invalid." };

  if (!shown) return <PageLoader label="Verifying your email…" />;

  return (
    <div className="space-y-4">
      <Alert tone={shown.kind === "ok" ? "success" : "error"}>{shown.message}</Alert>
      <ButtonLink href="/dashboard" className="w-full">
        Go to my dashboard
      </ButtonLink>
    </div>
  );
}
