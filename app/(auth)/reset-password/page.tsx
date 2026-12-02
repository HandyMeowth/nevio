import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthScreen } from "@/features/auth/components/AuthScreen";
import { ResetPasswordForm } from "@/features/auth/components/AuthForms";
import { authText } from "@/lib/i18n/auth";
import { requestLocale } from "@/lib/i18n/request";
import { PageLoading } from "@/components/layout/PageLoading";

export const metadata: Metadata = {
  title: "Choose a new password",
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ResetPasswordContent />
    </Suspense>
  );
}

async function ResetPasswordContent() {
  const locale = await requestLocale();
  const t = authText[locale].reset;

  return (
    <AuthScreen
      title={t.title}
      lede={t.lede}
      locale={locale}
      footer={
        <p>
          {t.needLink}{" "}
          <Link href="/forgot-password" className="font-semibold text-navy underline decoration-line underline-offset-4">
            {t.another}
          </Link>
        </p>
      }
    >
      <ResetPasswordForm locale={locale} />
    </AuthScreen>
  );
}
