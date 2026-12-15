"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field } from "@/components/ui/Field";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

const EMPTY = { email: "", phone: "", password: "" };

export function RegisterForm() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [adult, setAdult] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await register({
        email: form.email,
        password: form.password,
        phone: form.phone.trim() || undefined,
        accept_terms: acceptTerms,
        adult_declaration: adult,
      });
      router.replace("/dashboard?welcome=1");
    } catch (err) {
      setError(err instanceof ApiError ? err : new ApiError(0, "Could not reach the server. Please try again."));
      setSubmitting(false);
    }
  }

  const hasFieldErrors = error && Object.keys(error.errors).length > 0;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {error && !hasFieldErrors && <Alert tone="error">{error.message}</Alert>}

      <Field label="Email" type="email" autoComplete="email" required value={form.email} onChange={set("email")} error={error?.field("email")} />
      <div className="relative [&_input]:pr-20">
        <Field
          label="Password"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          required
          value={form.password}
          onChange={set("password")}
          error={error?.field("password")}
          hint="At least 8 characters, including uppercase and lowercase letters and a number."
        />
        <button type="button" className="absolute top-6 right-1 min-h-11 rounded-md px-3 text-sm font-semibold text-brand-blue hover:underline" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((visible) => !visible)}>
          {showPassword ? "Hide" : "Show"}
        </button>
      </div>
      <Field
        label="Mobile number (optional)"
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder="98765 43210"
        value={form.phone}
        onChange={set("phone")}
        error={error?.field("phone")}
      />
      <Checkbox
        checked={adult}
        onChange={(e) => setAdult(e.target.checked)}
        error={error?.field("adult_declaration")}
        label="I confirm that I am 18 years or older. (For a child, please contact UHC reception.)"
      />
      <Checkbox
        checked={acceptTerms}
        onChange={(e) => setAcceptTerms(e.target.checked)}
        error={error?.field("accept_terms")}
        label={
          <>
            I agree to the{" "}
            <Link href="/terms" className="text-brand-blue underline" target="_blank">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="text-brand-blue underline" target="_blank">
              Privacy Policy
            </Link>
            .
          </>
        }
      />

      <Button type="submit" size="lg" className="w-full" loading={submitting}>
        Create account
      </Button>
    </form>
  );
}
