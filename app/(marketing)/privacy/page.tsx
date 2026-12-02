import type { Metadata } from "next";
import { Suspense } from "react";
import { LegalPage } from "@/components/legal/LegalPage";
import { PageLoading } from "@/components/layout/PageLoading";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: "Privacy policy",
};

export default function PrivacyPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <PrivacyContent />
    </Suspense>
  );
}

async function PrivacyContent() {
  return <LegalPage locale={await requestLocale()} kind="privacy" />;
}
