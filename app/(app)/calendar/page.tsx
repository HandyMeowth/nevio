import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { ReminderToggle } from "@/features/reminders/components/ReminderToggle";
import { PushToggle } from "@/features/push/components/PushToggle";
import { modelo303DeadlineNote } from "@/features/reminders/relevance";
import { readFilingModels } from "@/features/reminders/services/relevance";
import { ReminderStoreError, readReminderChoice } from "@/features/reminders/services/store";
import { FilingCalendar } from "@/features/taxes/components/FilingCalendar";
import { filingSourceNotes, todayIso, upcomingDeadlines } from "@/features/taxes/calendar";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { uiLocale } from "@/lib/i18n/locale";
import { socialText } from "@/lib/i18n/social";
import { AppLoading } from "@/components/layout/AppLoading";

export const metadata: Metadata = {
  title: "Calendar",
};

export default function CalendarPage() {
  return (
    <Suspense fallback={<AppLoading />}>
      <CalendarContent />
    </Suspense>
  );
}

async function CalendarContent() {
  const context = await requireSession("/calendar");
  const snapshot = await loadSnapshot(context);
  if (isStoreError(snapshot)) {
    return (
      <AppShell current="calendar" pathname="/calendar">
        <StoreNotice message={snapshot.message} />
      </AppShell>
    );
  }
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }

  const t = socialText[uiLocale(snapshot.profile.preferredLanguage)].calendar;

  if (snapshot.profile.taxJurisdiction !== "ES") {
    return (
      <AppShell current="calendar" pathname="/calendar" locale={snapshot.profile.preferredLanguage}>
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{t.title}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.notAvailable}</p>
        </header>
      </AppShell>
    );
  }

  const today = todayIso(new Date(), snapshot.profile.timezone);
  let remindersOn: boolean | null = null;
  try {
    remindersOn = (await readReminderChoice(context.supabase, context.user.id)) !== null;
  } catch (error) {
    if (!(error instanceof ReminderStoreError)) {
      throw error;
    }
  }

  const models = await readFilingModels(context.supabase, context.user.id, Number(today.slice(0, 4)));

  return (
    <AppShell current="calendar" pathname="/calendar" locale={snapshot.profile.preferredLanguage}>
      <FilingCalendar
        selfEmployed={Boolean(snapshot.business)}
        today={today}
        deadlines={upcomingDeadlines(today, models)}
        sources={filingSourceNotes(models)}
        locale={snapshot.profile.preferredLanguage}
        modelo303Note={modelo303DeadlineNote(snapshot.business?.vatRegime, uiLocale(snapshot.profile.preferredLanguage))}
      />
      {remindersOn === null ? null : (
        <div className="mt-8">
          <ReminderToggle locale={snapshot.profile.preferredLanguage} on={remindersOn} email={context.user.email} />
        </div>
      )}
      {process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ? (
        <div className="mt-6">
          <PushToggle locale={uiLocale(snapshot.profile.preferredLanguage)} publicKey={process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY} />
        </div>
      ) : null}
    </AppShell>
  );
}
