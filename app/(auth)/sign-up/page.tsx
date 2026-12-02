import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthScreen } from "@/features/auth/components/AuthScreen";
import { SignUpForm } from "@/features/auth/components/AuthForms";
import { readAccountSnapshot, ProfileStoreError } from "@/features/profile/services/store";
import { resolvePostAuthPath } from "@/lib/auth/paths";
import { getSessionContext } from "@/lib/auth/session";
import { authText } from "@/lib/i18n/auth";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: "Create account",
};

export default function SignUpPage() {
  return (
    <Suspense fallback={<p className="px-5 py-8 text-sm text-muted">Loading account creation…</p>}>
      <SignUpContent />
    </Suspense>
  );
}

async function SignUpContent() {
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
    redirect(resolvePostAuthPath({ requested: "/overview", onboarded }));
  }

  const locale = await requestLocale();
  const t = authText[locale].signUp;

  return (
    <AuthScreen
      title={t.title}
      lede={t.lede}
      footer={
        <p>
          {t.already}{" "}
          <Link href="/sign-in" className="font-semibold text-navy underline decoration-line underline-offset-4">
            {t.signIn}
          </Link>
        </p>
      }
    >
      <SignUpForm locale={locale} />
    </AuthScreen>
  );
}
