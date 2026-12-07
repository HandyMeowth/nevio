import type { ProductModuleId } from "@/lib/modules";

/** The demo pages, by module. A module that is not here is not clickable in the demo. */
export const demoModules = {
  overview: "",
  activity: "actividad",
  transactions: "movimientos",
  invoices: "facturas",
  taxes: "impuestos",
  "social-security": "seguridad-social",
  retirement: "jubilacion",
  savings: "ahorros",
  calendar: "calendario",
  documents: "justificantes",
  copilot: "nevio-ai",
  settings: "ajustes",
} as const satisfies Partial<Record<ProductModuleId, string>>;

export type DemoModuleId = keyof typeof demoModules;

export function isDemoModule(value: string): value is DemoModuleId {
  return value in demoModules;
}

/** Where the demo lives in a language: Spanish at /demo, English at /demo/en. Static pages, no cookie. */
export function demoBase(locale: "es" | "en" = "es"): string {
  return locale === "en" ? "/demo/en" : "/demo";
}

/** The demo URL of a module, or null when the demo does not cover it. */
export function demoHref(module: string, locale: "es" | "en" = "es"): string | null {
  if (!isDemoModule(module)) {
    return null;
  }
  const slug = demoModules[module];
  return slug === "" ? demoBase(locale) : `${demoBase(locale)}/${slug}`;
}

export function moduleOfSlug(slug: string): DemoModuleId | null {
  const found = (Object.keys(demoModules) as DemoModuleId[]).find((module) => demoModules[module] === slug);
  return found ?? null;
}

/** The rail in the demo: a demo page for the modules the demo covers, no link for the rest. */
export function demoNavHrefs(moduleIds: readonly string[], locale: "es" | "en" = "es"): Record<string, string | null> {
  return Object.fromEntries(moduleIds.map((id) => [id, demoHref(id, locale)]));
}
