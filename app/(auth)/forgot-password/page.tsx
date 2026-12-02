import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthScreen } from "@/features/auth/components/AuthScreen";
import { ForgotPasswordForm } from "@/features/auth/components/AuthForms";
import { getSessionContext } from "@/lib/auth/session";
import { authText } from "@/lib/i18n/auth";
import { requestLocale } from "@/lib/i18n/request";
import { PageLoading } from "@/components/layout/PageLoading";

export const metadata: Metadata = {
  title: "Forgot password",
};

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ForgotPasswordContent />
    </Suspense>
  );
}

async function ForgotPasswordContent() {
  const context = await getSessionContext();
  if (context) {
    redirect("/overview");
  }

  const locale = await requestLocale();
  const t = authText[locale].forgot;

  return (
    <AuthScreen
      title={t.title}
      lede={t.lede}
      locale={locale}
      footer={
        <p>
          <Link href="/sign-in" className="font-semibold text-navy underline decoration-line underline-offset-4">
            {t.back}
          </Link>
        </p>
      }
    >
      <ForgotPasswordForm locale={locale} />
    </AuthScreen>
  );
}
