"use client";
import { useRouter } from "next/navigation";
import { Field } from "@/components/ui/Field";
import { ActionForm, value, write } from "@/features/doctors/forms";
export default function Page() {
  const router = useRouter();
  return (
    <section className="mx-auto max-w-lg p-6">
      <h1 className="my-5 text-3xl font-bold">Set your password</h1>
      <ActionForm
        submit="Activate account"
        run={async (f) => {
          await write("auth/set-password", {
            token: window.location.hash.slice(1),
            password: value(f, "password"),
            password_confirmation: value(f, "confirm"),
          });
          router.replace("/login");
        }}
      >
        <Field
          label="New password"
          type="password"
          autoComplete="new-password"
          name="password"
          required
        />
        <Field
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          name="confirm"
          required
        />
      </ActionForm>
    </section>
  );
}
