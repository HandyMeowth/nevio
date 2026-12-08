import { Info } from "lucide-react";
import type { ReactNode } from "react";
import { InstallApp } from "@/components/layout/InstallApp";
import { Wordmark } from "@/components/brand/Wordmark";
import { ModuleNav } from "@/components/layout/ModuleNav";
import { productModules, type ProductModuleId } from "@/lib/modules";

/**
 * The shape of the signed-in screens: the module rail and the page beside it.
 * The app and the public demo both use it, so the demo cannot drift from the app.
 */
export function AppFrame({
  current,
  hidden = [],
  lang,
  labels,
  laterLabel,
  banner,
  interactive = true,
  hrefs,
  prefetchFull,
  asideFooter,
  topBanner,
  children,
}: {
  current: ProductModuleId;
  /** Modules left out of the menu for this person. */
  hidden?: readonly ProductModuleId[];
  lang: string;
  labels: Partial<Record<string, string>>;
  laterLabel: string;
  /** One short line above the page. Left out when the top banner already says it. */
  banner?: ReactNode;
  /** False in the demo: the rail is shown, nothing is clickable. */
  interactive?: boolean;
  /** Replaces the rail links, by module id. The demo points them at its own pages. */
  hrefs?: Partial<Record<string, string | null>>;
  /** Passed to the side menu: the demo loads its screens ahead of the click. */
  prefetchFull?: boolean;
  asideFooter?: ReactNode;
  /** A line above the banner, for a notice that is not the app's own. */
  topBanner?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-full bg-paper md:grid md:grid-cols-[16.5rem_minmax(0,1fr)]">
      <aside className="print:hidden border-b border-white/10 bg-sidebar px-4 py-4 text-white md:flex md:min-h-screen md:flex-col md:border-b-0 md:border-r md:px-4 md:py-6">
        <Wordmark tone="light" />
        <nav aria-label="Application" className="mt-4 md:mt-6">
          <ModuleNav modules={productModules.filter((module) => !hidden.includes(module.id))} current={current} labels={labels} laterLabel={laterLabel} interactive={interactive} hrefs={hrefs} prefetchFull={prefetchFull} />
        </nav>
        <InstallApp locale={lang.startsWith("en") ? "en" : "es"} />
        {asideFooter}
      </aside>
      <div className="flex min-w-0 flex-col">
        {topBanner}
        {banner ? (
          <p className="flex items-center gap-2 border-b border-line bg-brand-soft/70 px-5 py-2 text-xs leading-5 text-navy print:hidden sm:px-8">
            <Info aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-brand-action" />
            <span>{banner}</span>
          </p>
        ) : null}
        <main id="main" lang={lang} className="mx-auto w-full min-w-0 max-w-5xl flex-1 px-5 py-8 print:max-w-none print:p-0 sm:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
