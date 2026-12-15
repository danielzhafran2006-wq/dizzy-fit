"use client";

import * as React from "react";
import { AppShell } from "@/components/layout/app-shell";
import { SupabaseCloudSync } from "@/features/platform/supabase-sync";
import { useFitnessStore } from "@/features/platform/fitness-store";

export default function AuthenticatedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const userEmail = useFitnessStore((s) => s.userEmail);

  return (
    <>
      <SupabaseCloudSync />
      <AppShell userEmail={userEmail}>{children}</AppShell>
    </>
  );
}
