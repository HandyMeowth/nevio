import Link from "next/link";
import { domainIcons } from "@/components/brand/domain-icons";
import type { ProductModule } from "@/lib/modules";

export function ModuleNav({
  modules,
  current,
  tone = "dark",
  labels,
  laterLabel = "Later",
  interactive = true,
  hrefs,
  prefetchFull = false,
}: {
  modules: readonly ProductModule[];
  current?: ProductModule["id"];
  tone?: "dark" | "light";
  /** Translated names by module id. A missing id keeps the module's own label. */
  labels?: Partial<Record<string, string>>;
  laterLabel?: string;
  /** False shows the rail without links. */
  interactive?: boolean;
  /** Replaces a module's link, by module id. A module missing here keeps its own. */
  hrefs?: Partial<Record<string, string | null>>;
  /** Loads each linked screen in full ahead of the click. Only for the public demo: its screens hold no account data. */
  prefetchFull?: boolean;
}) {
  return (
    <ul className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] md:mx-0 md:flex-col md:overflow-x-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden">
      {modules.map((module) => {
        const Icon = domainIcons[module.id as keyof typeof domainIcons];
        const currentItem = module.id === current;
        const href = hrefs ? hrefs[module.id] ?? null : module.href;
        if (href && interactive) {
          return (
            <li key={module.id} className="shrink-0">
              <Link
                href={href}
                prefetch={prefetchFull ? true : undefined}
                aria-current={currentItem ? "page" : undefined}
                className={`flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl px-3 text-sm font-semibold md:gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  tone === "dark" ? "focus-visible:outline-focus-on-dark" : "focus-visible:outline-brand"
                } ${
                  tone === "dark"
                    ? currentItem
                      ? "bg-brand-action text-white shadow-[0_6px_16px_rgba(106,63,242,0.4)]"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                    : currentItem
                      ? "bg-brand-soft text-navy"
                      : "text-ink hover:bg-paper"
                }`}
              >
                <Icon aria-hidden="true" strokeWidth={2} className="h-4 w-4 shrink-0" />
                {labels?.[module.id] ?? module.label}
              </Link>
            </li>
          );
        }

        return (
          <li key={module.id} className={href ? "shrink-0" : "hidden md:block"}>
            {/* Shown without a link: a module that is not built, or not in the demo. */}
            <span
              className={`flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm md:gap-3 ${
                module.href && module.id === current ? (tone === "dark" ? "bg-brand-action text-white" : "bg-brand-soft text-navy") : tone === "dark" ? "text-white/75" : "text-muted"
              }`}
            >
              <Icon aria-hidden="true" strokeWidth={2} className="h-4 w-4 shrink-0" />
              <span className="whitespace-nowrap">{labels?.[module.id] ?? module.label}</span>
              {module.href ? null : <span className="ml-auto text-xs font-medium">{laterLabel}</span>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
