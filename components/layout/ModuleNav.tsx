import {
  ArrowLeftRight,
  CalendarDays,
  FileText,
  Landmark,
  LayoutDashboard,
  Settings,
  Shield,
  Sparkles,
  Activity,
} from "lucide-react";
import Link from "next/link";
import type { ProductModule } from "@/lib/modules";

const icons = {
  overview: LayoutDashboard,
  activity: Activity,
  transactions: ArrowLeftRight,
  documents: FileText,
  taxes: Landmark,
  "social-security": Shield,
  calendar: CalendarDays,
  copilot: Sparkles,
  settings: Settings,
} as const;

export function ModuleNav({
  modules,
  current,
  tone = "dark",
}: {
  modules: readonly ProductModule[];
  current?: ProductModule["id"];
  tone?: "dark" | "light";
}) {
  return (
    <ul className="flex flex-col gap-1">
      {modules.map((module) => {
        const Icon = icons[module.id as keyof typeof icons];
        const currentItem = module.id === current;
        if (module.href) {
          return (
            <li key={module.id}>
              <Link
                href={module.href}
                aria-current={currentItem ? "page" : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E4D8FF] ${
                  tone === "dark"
                    ? currentItem
                      ? "bg-white/10 text-white"
                      : "text-white hover:bg-white/10"
                    : currentItem
                      ? "bg-brand-soft text-navy"
                      : "text-ink hover:bg-paper"
                }`}
              >
                <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                {module.label}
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
              <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{module.label}</span>
              <span className="ml-auto text-xs font-medium">Later</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
