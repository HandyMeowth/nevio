import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { AppFrame } from "@/components/layout/AppFrame";
import { AppServiceWorker } from "@/features/mobile/components/AppServiceWorker";
import { KeepAccountButton } from "@/features/account/components/KeepAccountButton";
import { readDeletionLabel } from "@/features/account/status";
import { SignOutButton } from "@/features/auth/components/SignOutButton";
import { uiLocale } from "@/lib/i18n/locale";
import { shellText } from "@/lib/i18n/shell";
import { effectiveLocale } from "@/lib/locale";
import type { ProductModuleId } from "@/lib/modules";

export async function AppShell({
  current,
  pathname,
  locale = "en",
  banner,
  children,
}: {
  current: ProductModuleId;
  pathname: string;
  locale?: string;
  banner?: string;
  children: React.ReactNode;
}) {
  const lang = effectiveLocale(pathname, locale);
  const text = shellText[uiLocale(lang)];
  const deletionOn = await readDeletionLabel();

  return (
    <AppFrame
      current={current}
      lang={lang}
      labels={text.modules}
      laterLabel={text.later}
      banner={banner ?? text.banner}
      asideFooter={
        // On a phone the same button is on the settings page, so the rail stays short.
        <div className="hidden md:mt-auto md:block md:pt-6">
          <SignOutButton label={text.signOut} />
        </div>
      }
      topBanner={
        deletionOn ? (
          <div className="border-b border-line bg-coral-soft px-5 py-3 text-sm text-coral-ink print:hidden sm:px-8">
            <p>{text.deletion(deletionOn)}</p>
            <KeepAccountButton label={text.keepAccount} savingLabel={text.saving} locale={lang} />
          </div>
        ) : null
      }
    >
      <AppServiceWorker />
      <DocumentLocale locale={lang} title={uiLocale(lang) === "es" ? `${text.modules[current]} · NEVIO` : undefined} />
      {children}
    </AppFrame>
  );
}
