import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { OverviewPanel } from "@/features/dashboard/components/OverviewPanel";

export const metadata: Metadata = {
  title: "Overview",
};

export default function OverviewPage() {
  return (
    <AppShell current="overview">
      <OverviewPanel />
    </AppShell>
  );
}
