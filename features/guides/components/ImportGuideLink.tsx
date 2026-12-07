import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { importGuidePublished } from "@/features/guides/import-guide-flag";
import type { UiLocale } from "@/lib/i18n/locale";

/** Under the AEAT file button: how to import the file on the Sede. Hidden until the guide is published. */
export function ImportGuideLink({ locale }: { locale: UiLocale }) {
  if (!importGuidePublished) return null;
  return (
    <Link href="/guias/presentar-modelo-303-con-fichero" className="mt-3 ml-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-action">
      {locale === "es" ? "Cómo presentarlo en la Sede" : "How to file it on the Sede"}
      <ArrowRight aria-hidden="true" className="h-4 w-4" />
    </Link>
  );
}
