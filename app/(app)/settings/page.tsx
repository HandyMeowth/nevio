import { InstallApp } from "@/features/mobile/components/InstallApp";
import { GestorShareCard } from "@/features/gestor/components/GestorShareCard";
import { readActiveShare } from "@/features/gestor/services/shares";
import { ProfileCard } from "@/features/settings/components/ProfileCard";
import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DeleteAccountForm } from "@/features/account/components/DeleteAccountForm";
import { readFounderPlaces } from "@/features/billing/services/founder";
import { BillingCard } from "@/features/billing/components/BillingCard";
import { canManageSubscription, monthlyPriceMinor, planCurrency, yearlyPriceMinor } from "@/features/billing/plan";
import { BillingStoreError, readSubscription } from "@/features/billing/services/store";
import { FoundationSettings } from "@/features/profile/components/FoundationSettings";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import { uiLocale, type UiLocale } from "@/lib/i18n/locale";
import { settingsText } from "@/lib/i18n/settings";
import { AppLoading } from "@/components/layout/AppLoading";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsPage() {
  return (
    <Suspense fallback={<AppLoading />}>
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

  const language = uiLocale(snapshot.profile.preferredLanguage);
  const t = settingsText[language].index;
  let subscription = null;
  let billingFailed = false;
  try {
    subscription = await readSubscription(context.supabase, context.user.id);
  } catch (error) {
    if (error instanceof BillingStoreError) {
      billingFailed = true;
    } else {
      throw error;
    }
  }
  const manage = canManageSubscription(subscription, new Date());
  const renewal = manage && subscription?.currentPeriodEnd ? madridDay(subscription.currentPeriodEnd, language) : null;

  return (
    <AppShell current="settings" pathname="/settings" locale={snapshot.profile.preferredLanguage}>
      <div className="mb-8">
        <ProfileCard snapshot={snapshot} locale={language} links={{ profile: "/settings/profile", professional: "/settings/professional" }} />
      </div>
      <BillingCard
        locale={language}
        plan={manage ? "paid" : "free"}
        renewal={renewal}
        ending={Boolean(subscription && (subscription.cancelAtPeriodEnd || subscription.status === "canceled"))}
        manage={manage}
        failed={billingFailed}
        monthly={formatMoney(monthlyPriceMinor, planCurrency, language)}
        yearly={formatMoney(yearlyPriceMinor, planCurrency, language)}
        founder={manage ? null : await readFounderPlaces()}
      />
      <div className="mb-8">
        <GestorShareCard locale={language} active={await readActiveShare(context.supabase, context.user.id).catch(() => "missing" as const)} />
      </div>
      <div className="mb-8">
        <InstallApp locale={language} />
      </div>
      <section className="mb-8" aria-labelledby="your-data-heading">
        <Card className="p-5">
          <h2 id="your-data-heading" className="text-2xl font-semibold text-navy">
            {t.dataTitle}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
            {t.dataBody}
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <a href="/api/export?format=json" className={buttonClassName("primary", "w-full sm:w-auto")}>
              {t.downloadJson}
            </a>
            <a href="/api/export?format=csv" className={buttonClassName("primary", "w-full sm:w-auto")}>
              {t.downloadCsv}
            </a>
          </div>
        </Card>
      </section>
      <section id="delete-account" className="mb-8" aria-labelledby="delete-account-heading">
        <Card className="p-5">
          <h2 id="delete-account-heading" className="text-2xl font-semibold text-navy">
            {t.deleteTitle}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-ink">
            {t.deleteBody}
          </p>
          <p className="mt-3 text-sm">
            <a href="#your-data-heading" className="font-semibold text-navy underline decoration-line underline-offset-4">
              {t.goToExport}
            </a>
          </p>
          <div className="mt-5">
            <DeleteAccountForm requested={Boolean(snapshot.profile.deletionRequestedAt)} locale={language} />
          </div>
        </Card>
      </section>
      <FoundationSettings env={process.env} locale={language} />
    </AppShell>
  );
}

/** The calendar day of a timestamp in Madrid, shown with the same date style as the rest of the app. */
function madridDay(iso: string, locale: UiLocale): string | null {
  const time = Date.parse(iso);
  if (!Number.isFinite(time)) {
    return null;
  }
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(time));
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value;
  const year = value("year");
  const month = value("month");
  const day = value("day");
  if (!year || !month || !day) {
    return null;
  }
  const formatted = formatDate(`${year}-${month}-${day}`, locale);
  return formatted === "Unknown date" || formatted === "Fecha desconocida" ? null : formatted;
}
