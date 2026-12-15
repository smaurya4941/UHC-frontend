"use client";

import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field, SelectField } from "@/components/ui/Field";
import { api, ApiError, type Resource } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { User } from "@/lib/types";
import { MfaSettings } from "./MfaSettings";
import { ActionForm, value, write } from "@/features/doctors/forms";

function toLocalPhone(phone: string | null | undefined) {
  return phone?.replace(/^\+91/, "") ?? "";
}

function ProfileForm({ user }: { user: User }) {
  const { setUser } = useAuth();
  const p = user.patient_profile;
  const [form, setForm] = useState({
    name: user.name,
    phone: toLocalPhone(user.phone),
    date_of_birth: p?.date_of_birth ?? "",
    gender: p?.gender ?? "",
    address: p?.address ?? "",
    emergency_contact_name: p?.emergency_contact_name ?? "",
    emergency_contact_phone: toLocalPhone(p?.emergency_contact_phone),
  });
  const [error, setError] = useState<ApiError | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setSaved(false);
    setForm((f) => ({ ...f, [key]: e.target.value }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const body: Record<string, string | null> = { name: form.name };
    if (user.phone || form.phone.trim()) body.phone = form.phone;
    if (p !== undefined && p !== null) {
      for (const key of ["date_of_birth", "gender", "address", "emergency_contact_name", "emergency_contact_phone"] as const) {
        body[key] = form[key] === "" ? null : form[key];
      }
    }
    try {
      const res = await api<Resource<User>>("/api/v1/auth/me", { method: "PATCH", body });
      setUser(res.data);
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiError ? err : new ApiError(0, "Could not reach the server."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4 md:grid-cols-2">
      {saved && <div className="md:col-span-2"><Alert tone="success">Profile saved.</Alert></div>}
      {error && Object.keys(error.errors).length === 0 && <div className="md:col-span-2"><Alert tone="error">{error.message}</Alert></div>}
      <Field label="Full name" required value={form.name} onChange={set("name")} error={error?.field("name")} />
      <Field label="Current email" value={user.email} disabled />
      <Field label={user.phone ? "Mobile number" : "Mobile number (optional)"} type="tel" inputMode="numeric" required={!!user.phone} value={form.phone} onChange={set("phone")} error={error?.field("phone")} />
      {p && (
        <>
          <Field label="Date of birth" type="date" value={form.date_of_birth} onChange={set("date_of_birth")} error={error?.field("date_of_birth")} />
          <SelectField label="Gender" value={form.gender} onChange={set("gender")} error={error?.field("gender")}>
            <option value="">Select…</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="other">Other</option>
            <option value="prefer_not_to_say">Prefer not to say</option>
          </SelectField>
          <Field label="Address" value={form.address} onChange={set("address")} error={error?.field("address")} />
          <Field label="Emergency contact name" value={form.emergency_contact_name} onChange={set("emergency_contact_name")} error={error?.field("emergency_contact_name")} />
          <Field
            label="Emergency contact mobile"
            type="tel"
            inputMode="numeric"
            value={form.emergency_contact_phone}
            onChange={set("emergency_contact_phone")}
            error={error?.field("emergency_contact_phone")}
          />
        </>
      )}
      <div className="md:col-span-2">
        <Button type="submit" loading={saving}>Save profile</Button>
      </div>
    </form>
  );
}

function PasswordForm() {
  const empty = { current_password: "", password: "", password_confirmation: "" };
  const [form, setForm] = useState(empty);
  const [error, setError] = useState<ApiError | null>(null);
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  const set = (key: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setDone(false);
    try {
      await api("/api/v1/auth/password", { method: "PUT", body: form });
      setForm(empty);
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err : new ApiError(0, "Could not reach the server."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid max-w-md gap-4">
      {done && <Alert tone="success">Password updated. Other devices have been signed out.</Alert>}
      <Field label="Current password" type="password" autoComplete="current-password" required value={form.current_password} onChange={set("current_password")} error={error?.field("current_password")} />
      <Field label="New password" type="password" autoComplete="new-password" required value={form.password} onChange={set("password")} error={error?.field("password")} />
      <Field label="Confirm new password" type="password" autoComplete="new-password" required value={form.password_confirmation} onChange={set("password_confirmation")} />
      <div>
        <Button type="submit" loading={saving}>Change password</Button>
      </div>
    </form>
  );
}

export function AccountSettings() {
  const { user, refresh } = useAuth();
  if (!user) return null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-brand-navy">My account</h1>
      {/* Security first when setup is pending: it is the only thing such a user can do. */}
      {user.mfa.setup_required && (
        <div id="security" className="scroll-mt-4">
          <Card title="Two-step verification">
            <MfaSettings user={user} />
          </Card>
        </div>
      )}
      <Card title="Profile">
        <ProfileForm user={user} />
      </Card>
      <Card title="Password">
        <PasswordForm />
      </Card>
      <ActionForm title="Change email" submit="Change and verify email" run={async f=>{await write("auth/email",{email:value(f,"email"),current_password:value(f,"password")},"PUT");await refresh();}}>
        <Field label="New email" type="email" name="email" required/>
        <Field label="Current password" type="password" name="password" autoComplete="current-password" required/>
      </ActionForm>
      {!user.mfa.setup_required && (
        <div id="security" className="scroll-mt-4">
          <Card title="Two-step verification">
            <MfaSettings user={user} />
          </Card>
        </div>
      )}
    </div>
  );
}
