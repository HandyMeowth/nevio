import { Wordmark } from "@/components/brand/Wordmark";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { ModuleNav } from "@/components/layout/ModuleNav";
import { KeepAccountButton } from "@/features/account/components/KeepAccountButton";
import { readDeletionLabel } from "@/features/account/status";
import { SignOutButton } from "@/features/auth/components/SignOutButton";
import { effectiveLocale } from "@/lib/locale";
import { productModules, type ProductModuleId } from "@/lib/modules";

export async function AppShell({
  current,
  pathname,
  locale = "en",
  banner = "Your profile is stored on your account. Tax and social security figures are estimates you run yourself. Documents and open banking are not live.",
  children,
}: {
  current: ProductModuleId;
  pathname: string;
  locale?: string;
  banner?: string;
  children: React.ReactNode;
}) {
  const lang = effectiveLocale(pathname, locale);
  const deletionOn = await readDeletionLabel();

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
        {deletionOn ? (
          <div className="border-b border-line bg-coral-soft px-5 py-3 text-sm text-coral-ink sm:px-8">
            <p>Your account will be deleted on {deletionOn}. You can keep using NEVIO until then.</p>
            <KeepAccountButton />
          </div>
        ) : null}
        <p className="border-b border-line bg-brand-soft px-5 py-3 text-sm text-navy sm:px-8">{banner}</p>
        <main id="main" lang={lang} className="mx-auto w-full min-w-0 max-w-5xl flex-1 px-5 py-8 sm:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
