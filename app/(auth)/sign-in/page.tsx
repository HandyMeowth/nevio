import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthScreen } from "@/features/auth/components/AuthScreen";
import { SignInForm } from "@/features/auth/components/AuthForms";
import { readAccountSnapshot, ProfileStoreError } from "@/features/profile/services/store";
import { resolvePostAuthPath, safeNextPath } from "@/lib/auth/paths";
import { getSessionContext } from "@/lib/auth/session";
import { authText } from "@/lib/i18n/auth";
import { requestLocale } from "@/lib/i18n/request";
import { PageLoading } from "@/components/layout/PageLoading";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; notice?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageLoading />}>
      <SignInContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SignInContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; notice?: string | string[] }>;
}) {
  const query = await searchParams;
  const requested = typeof query.next === "string" ? query.next : "/overview";
  const notice = typeof query.notice === "string" ? query.notice : undefined;
  const context = await getSessionContext();
  if (context) {
    let onboarded = false;
    try {
      const snapshot = await readAccountSnapshot(context.supabase, context.user.id);
      onboarded = Boolean(snapshot?.profile.onboardingCompletedAt);
    } catch (error) {
      if (error instanceof ProfileStoreError) {
        redirect("/onboarding");
      }
      throw error;
    }
    redirect(resolvePostAuthPath({ requested, onboarded }));
  }

  const locale = await requestLocale();
  const t = authText[locale].signIn;

  return (
    <AuthScreen
      title={t.title}
      lede={t.lede}
      locale={locale}
      footer={
        <p>
          {t.newHere}{" "}
          <Link href="/sign-up" className="font-semibold text-navy underline decoration-line underline-offset-4">
            {t.create}
          </Link>
        </p>
      }
    >
      <SignInForm next={safeNextPath(requested)} notice={notice} locale={locale} />
    </AuthScreen>
  );
}
