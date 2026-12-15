import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = { title: "Create patient account" };

export default function RegisterPage() {
  return (
    <AuthCard
      title="Create a patient account"
      subtitle="Create an account to book and manage consultations."
      footer={
        <>
          Already registered?{" "}
          <Link href="/login" className="font-medium text-brand-blue hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthCard>
  );
}
