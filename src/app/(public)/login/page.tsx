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
          {process.env.NEXT_PUBLIC_DEMO_MODE === "true" && (
            <span className="mt-5 block rounded-2xl bg-slate-50 p-4 text-left">
              <span className="block text-xs font-bold tracking-wider text-slate-500 uppercase">Demo preview (no sign-in needed)</span>
              <span className="mt-3 grid grid-cols-2 gap-2">
                <Link href="/demo/patient" className="rounded-xl bg-white px-3 py-2.5 text-center font-semibold text-brand-blue shadow-soft hover:ring-1 hover:ring-brand-blue/30">
                  Patient portal
                </Link>
                <Link href="/demo/doctor" className="rounded-xl bg-white px-3 py-2.5 text-center font-semibold text-accent-violet shadow-soft hover:ring-1 hover:ring-accent-violet/30">
                  Doctor portal
                </Link>
              </span>
            </span>
          )}
        </>
      }
    >
      <Suspense fallback={<PageLoader />}>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
