import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { FoundationSettings } from "@/features/profile/components/FoundationSettings";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsPage() {
  return (
    <AppShell current="settings">
      <Suspense fallback={<p className="text-muted">Checking configuration…</p>}>
        <ConfigurationStatus />
      </Suspense>
    </AppShell>
  );
}

async function ConfigurationStatus() {
  await connection();
  return <FoundationSettings env={process.env} />;
}
