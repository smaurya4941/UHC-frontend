"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field } from "@/components/ui/Field";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

const EMPTY = { name: "", email: "", phone: "", password: "", password_confirmation: "" };

export function RegisterForm() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [adult, setAdult] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await register({ ...form, accept_terms: acceptTerms, adult_declaration: adult });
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

      <Field label="Full name" autoComplete="name" required value={form.name} onChange={set("name")} error={error?.field("name")} />
      <Field label="Email" type="email" autoComplete="email" required value={form.email} onChange={set("email")} error={error?.field("email")} />
      <Field
        label="Mobile number"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        required
        placeholder="98765 43210"
        value={form.phone}
        onChange={set("phone")}
        error={error?.field("phone")}
        hint="10-digit Indian mobile number"
      />
      <Field
        label="Password"
        type="password"
        autoComplete="new-password"
        required
        value={form.password}
        onChange={set("password")}
        error={error?.field("password")}
        hint="At least 8 characters with upper and lower case letters and a number"
      />
      <Field
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        required
        value={form.password_confirmation}
        onChange={set("password_confirmation")}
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
