import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { RetaForm } from "@/features/social-security/components/RetaForm";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";

export const metadata: Metadata = {
  title: "Social Security",
};

export default function SocialSecurityPage() {
  return (
    <Suspense fallback={<p className="px-5 py-8 text-sm text-muted">Loading social security…</p>}>
      <SocialSecurityContent />
    </Suspense>
  );
}

async function SocialSecurityContent() {
  const context = await requireSession("/social-security");
  const snapshot = await loadSnapshot(context);
  if (isStoreError(snapshot)) {
    return (
      <AppShell current="social-security" pathname="/social-security">
        <StoreNotice message={snapshot.message} />
      </AppShell>
    );
  }
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }

  const banner = "This RETA range is an estimate and is not saved. Documents and open banking are not live.";

  if (snapshot.profile.taxJurisdiction !== "ES") {
    return (
      <AppShell current="social-security" pathname="/social-security" locale={snapshot.profile.preferredLanguage} banner={banner}>
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">Social Security</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">RETA 2026</h1>
          <p className="mt-3 text-lg leading-8 text-muted">This estimate is not available for your jurisdiction.</p>
        </header>
      </AppShell>
    );
  }

  return (
    <AppShell current="social-security" pathname="/social-security" locale={snapshot.profile.preferredLanguage} banner={banner}>
      <div className="min-w-0 space-y-8">
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">Social Security</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">RETA 2026</h1>
          <p className="mt-3 text-lg leading-8 text-muted">
            A contribution range for 2026, from the net result you enter. Nothing is saved.
          </p>
        </header>
        <Card className="p-5">
          <h2 className="text-2xl font-semibold text-navy">Before you rely on this estimate</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-ink">
            <li>You choose the contribution base inside the range. This page shows the minimum and the maximum.</li>
            <li>Seguridad Social regularizes the contributions at the end of the year from the real income.</li>
            <li>Reductions such as the cuota reducida are not included.</li>
            <li>This is not advice.</li>
            <li>NEVIO takes no administrative step. Nothing is registered and nothing is paid.</li>
          </ul>
        </Card>
        <RetaForm />
      </div>
    </AppShell>
  );
}
