"use client";

import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/lib/auth";

/** Placeholder overview used by each dashboard until its module is built. */
export function WelcomePanel({ heading, upcoming }: { heading: string; upcoming: ReactNode }) {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-navy">{heading}</h1>
        <p className="text-slate-600">Welcome, {user?.name}.</p>
      </div>
      <Card title="What's coming here">{upcoming}</Card>
    </div>
  );
}
