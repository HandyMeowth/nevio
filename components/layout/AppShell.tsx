import { Wordmark } from "@/components/brand/Wordmark";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { ModuleNav } from "@/components/layout/ModuleNav";
import { SignOutButton } from "@/features/auth/components/SignOutButton";
import { effectiveLocale } from "@/lib/locale";
import { productModules, type ProductModuleId } from "@/lib/modules";

export function AppShell({
  current,
  pathname,
  locale = "en",
  children,
}: {
  current: ProductModuleId;
  pathname: string;
  locale?: string;
  children: React.ReactNode;
}) {
  const lang = effectiveLocale(pathname, locale);

  return (
    <div className="min-h-full bg-paper md:grid md:grid-cols-[16.5rem_minmax(0,1fr)]">
      <DocumentLocale locale={lang} />
      <aside className="border-b border-white/10 bg-navy px-4 py-4 text-white md:flex md:min-h-screen md:flex-col md:border-b-0 md:border-r md:px-4 md:py-6">
        <Wordmark tone="light" />
        <nav aria-label="Application" className="mt-6">
          <ModuleNav modules={productModules} current={current} />
        </nav>
        <div className="mt-6 md:mt-auto md:pt-6">
          <SignOutButton />
        </div>
      </aside>
      <div className="flex min-w-0 flex-col">
        <p className="border-b border-line bg-brand-soft px-5 py-3 text-sm text-navy sm:px-8">
          Your profile is stored on your account. Tax, social security, documents, and open banking are not live.
        </p>
        <main id="main" lang={lang} className="mx-auto w-full min-w-0 max-w-5xl flex-1 px-5 py-8 sm:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
