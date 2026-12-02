import Link from "next/link";
import { domainIcons } from "@/components/brand/domain-icons";
import type { ProductModule } from "@/lib/modules";

export function ModuleNav({
  modules,
  current,
  tone = "dark",
  labels,
  laterLabel = "Later",
}: {
  modules: readonly ProductModule[];
  current?: ProductModule["id"];
  tone?: "dark" | "light";
  /** Translated names by module id. A missing id keeps the module's own label. */
  labels?: Partial<Record<string, string>>;
  laterLabel?: string;
}) {
  return (
    <ul className="flex flex-col gap-1">
      {modules.map((module) => {
        const Icon = domainIcons[module.id as keyof typeof domainIcons];
        const currentItem = module.id === current;
        if (module.href) {
          return (
            <li key={module.id}>
              <Link
                href={module.href}
                aria-current={currentItem ? "page" : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  tone === "dark" ? "focus-visible:outline-focus-on-dark" : "focus-visible:outline-brand"
                } ${
                  tone === "dark"
                    ? currentItem
                      ? "bg-brand-action text-white shadow-[0_6px_16px_rgba(105,56,232,0.4)]"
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
          <li key={module.id}>
            <span
              className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm ${
                tone === "dark" ? "text-white/75" : "text-muted"
              }`}
            >
              <Icon aria-hidden="true" strokeWidth={2} className="h-4 w-4 shrink-0" />
              <span>{labels?.[module.id] ?? module.label}</span>
              <span className="ml-auto text-xs font-medium">{laterLabel}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
