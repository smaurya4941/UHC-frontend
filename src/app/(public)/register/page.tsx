import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = { title: "Create patient account" };

export default function RegisterPage() {
  return (
    <AuthCard
      title="Create your account"
      subtitle="Register as a patient to book consultations."
      footer={
        <>
          Already registered?{" "}
          <Link href="/login" className="font-medium text-brand-blue hover:underline">
            Log in
          </Link>
          <br />
          Are you a doctor? Doctor registration opens with the Consult a Doctor module.
        </>
      }
    >
      <RegisterForm />
    </AuthCard>
  );
}
