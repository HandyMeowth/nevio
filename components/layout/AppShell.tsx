import { Wordmark } from "@/components/brand/Wordmark";
import { ModuleNav } from "@/components/layout/ModuleNav";
import { productModules, type ProductModuleId } from "@/lib/modules";

export function AppShell({
  current,
  children,
}: {
  current: ProductModuleId;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-full bg-paper md:grid md:grid-cols-[16.5rem_minmax(0,1fr)]">
      <aside className="border-b border-white/10 bg-navy px-4 py-4 text-white md:min-h-screen md:border-b-0 md:border-r md:px-4 md:py-6">
        <Wordmark tone="light" />
        <nav aria-label="Application" className="mt-6">
          <ModuleNav modules={productModules} current={current} />
        </nav>
      </aside>
      <div className="flex min-w-0 flex-col">
        <p className="border-b border-line bg-brand-soft px-5 py-3 text-sm text-navy sm:px-8">
          Preview foundation. Nothing on these screens is stored, and no tax, social-security, or bank connection is live.
        </p>
        <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-5 py-8 sm:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
