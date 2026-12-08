import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { LoginForm } from "@/components/auth/LoginForm";
import { PageLoader } from "@/components/ui/Spinner";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <AuthCard
      title="Log in"
      subtitle="Welcome back to Unified Health Clinics."
      footer={
        <>
          New patient?{" "}
          <Link href="/register" className="font-medium text-brand-blue hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <Suspense fallback={<PageLoader />}>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
