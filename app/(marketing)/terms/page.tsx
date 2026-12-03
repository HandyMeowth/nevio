import type { Metadata } from "next";
import { Suspense } from "react";
import { LegalPage } from "@/components/legal/LegalPage";
import { PageLoading } from "@/components/layout/PageLoading";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: "Terms of sale",
};

export default function TermsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <LegalContent />
    </Suspense>
  );
}

async function LegalContent() {
  return <LegalPage locale={await requestLocale()} kind="terms" />;
}
