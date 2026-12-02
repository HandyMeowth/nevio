import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DeleteAccountForm } from "@/features/account/components/DeleteAccountForm";
import { FoundationSettings } from "@/features/profile/components/FoundationSettings";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsPage() {
  return (
    <Suspense fallback={<p className="px-5 py-8 text-sm text-muted">Loading settings…</p>}>
      <SettingsContent />
    </Suspense>
  );
}

async function SettingsContent() {
  const context = await requireSession("/settings");
  const snapshot = await loadSnapshot(context);
  if (isStoreError(snapshot)) {
    return (
      <AppShell current="settings" pathname="/settings">
        <StoreNotice message={snapshot.message} />
      </AppShell>
    );
  }
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }

  return (
    <AppShell current="settings" pathname="/settings" locale={snapshot.profile.preferredLanguage}>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/settings/profile" className="text-sm font-semibold text-navy underline decoration-line underline-offset-4">
          Profile
        </Link>
        <Link href="/settings/professional" className="text-sm font-semibold text-navy underline decoration-line underline-offset-4">
          Professional details
        </Link>
      </div>
      <section className="mb-8" aria-labelledby="your-data-heading">
        <Card className="p-5">
          <h2 id="your-data-heading" className="text-2xl font-semibold text-navy">
            Your data
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
            Download a copy of your profile, work situation, accounts, imports, transactions, and rules. JSON includes all of them. CSV is the transactions.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <a href="/api/export?format=json" className={buttonClassName("primary", "w-full sm:w-auto")}>
              Download JSON
            </a>
            <a href="/api/export?format=csv" className={buttonClassName("primary", "w-full sm:w-auto")}>
              Download CSV
            </a>
          </div>
        </Card>
      </section>
      <section id="delete-account" className="mb-8" aria-labelledby="delete-account-heading">
        <Card className="p-5">
          <h2 id="delete-account-heading" className="text-2xl font-semibold text-navy">
            Delete account
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-ink">
            Spanish law asks you to keep supporting records for four to six years. Download a copy before you continue. Nothing is erased today. The account stays available for 30 days, and you can cancel until then.
          </p>
          <p className="mt-3 text-sm">
            <a href="#your-data-heading" className="font-semibold text-navy underline decoration-line underline-offset-4">
              Go to your export
            </a>
          </p>
          <div className="mt-5">
            <DeleteAccountForm requested={Boolean(snapshot.profile.deletionRequestedAt)} />
          </div>
        </Card>
      </section>
      <FoundationSettings env={process.env} />
    </AppShell>
  );
}
