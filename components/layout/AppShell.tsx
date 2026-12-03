import { Wordmark } from "@/components/brand/Wordmark";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { ModuleNav } from "@/components/layout/ModuleNav";
import { KeepAccountButton } from "@/features/account/components/KeepAccountButton";
import { readDeletionLabel } from "@/features/account/status";
import { SignOutButton } from "@/features/auth/components/SignOutButton";
import { uiLocale } from "@/lib/i18n/locale";
import { shellText } from "@/lib/i18n/shell";
import { effectiveLocale } from "@/lib/locale";
import { productModules, type ProductModuleId } from "@/lib/modules";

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
    <div className="min-h-full bg-paper md:grid md:grid-cols-[16.5rem_minmax(0,1fr)]">
      <DocumentLocale locale={lang} title={uiLocale(lang) === "es" ? `${text.modules[current]} · NEVIO` : undefined} />
      <aside className="print:hidden border-b border-white/10 bg-sidebar px-4 py-4 text-white md:flex md:min-h-screen md:flex-col md:border-b-0 md:border-r md:px-4 md:py-6">
        <Wordmark tone="light" />
        <nav aria-label="Application" className="mt-4 md:mt-6">
          <ModuleNav modules={productModules} current={current} labels={text.modules} laterLabel={text.later} />
        </nav>
        {/* On a phone the same button is on the settings page, so the rail stays short. */}
        <div className="hidden md:mt-auto md:block md:pt-6">
          <SignOutButton label={text.signOut} />
        </div>
      </aside>
      <div className="flex min-w-0 flex-col">
        {deletionOn ? (
          <div className="border-b border-line bg-coral-soft px-5 py-3 text-sm text-coral-ink print:hidden sm:px-8">
            <p>{text.deletion(deletionOn)}</p>
            <KeepAccountButton label={text.keepAccount} savingLabel={text.saving} locale={lang} />
          </div>
        ) : null}
        <p className="border-b border-line bg-brand-soft px-5 py-3 text-sm text-navy print:hidden sm:px-8">{banner ?? text.banner}</p>
        <main id="main" lang={lang} className="mx-auto w-full min-w-0 max-w-5xl flex-1 px-5 py-8 print:max-w-none print:p-0 sm:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
