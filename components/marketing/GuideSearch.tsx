"use client";

import Link from "next/link";
import { Search, X } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { guidesText } from "@/lib/i18n/guides";
import type { UiLocale } from "@/lib/i18n/locale";

export type GuideSearchItem = {
  slug: string;
  title: string;
  description: string;
  /** Group heading on the full list, and a tag on the results. */
  group: string;
  lang?: "en";
  /** Section headings and the category, searched but not shown. */
  extra: string;
};

/** Lower case, no accents, single spaces: "Declaración" and "declaracion" match. */
export function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Articles are written in English and most readers search in Spanish: a Spanish word also
 * matches its English equivalent, and the reverse.
 */
const synonyms: Record<string, readonly string[]> = {
  iva: ["vat"],
  vat: ["iva"],
  renta: ["income tax", "tax return"],
  irpf: ["income tax"],
  cuota: ["contribution"],
  cotizacion: ["contribution"],
  gasto: ["expense"],
  gastos: ["expense"],
  deducible: ["deductible"],
  deducibles: ["deductible"],
  factura: ["invoic"],
  facturas: ["invoic"],
  facturar: ["invoic"],
  alta: ["register"],
  autonomo: ["self-employed", "autonomo"],
  autonomos: ["self-employed", "autonomo"],
  jubilacion: ["retirement", "pension"],
  pension: ["retirement", "jubilacion"],
  hacienda: ["tax agency", "aeat"],
  extranjero: ["foreign"],
  mudarse: ["moving"],
  impuestos: ["tax"],
  plazos: ["deadline"],
  clientes: ["client"],
};

function matches(text: string, word: string): boolean {
  return text.includes(word) || (synonyms[word] ?? []).some((alternative) => text.includes(alternative));
}

/** Every word of the query must appear in the item, or its translation. Title hits come first. */
export function searchGuides(items: readonly GuideSearchItem[], query: string): GuideSearchItem[] {
  const words = normalizeSearch(query).split(" ").filter(Boolean);
  if (words.length === 0) return [...items];
  const scored = items
    .map((item, index) => {
      const title = normalizeSearch(item.title);
      const all = normalizeSearch(`${item.title} ${item.description} ${item.group} ${item.extra}`);
      if (!words.every((word) => matches(all, word))) return null;
      const titleHits = words.filter((word) => matches(title, word)).length;
      return { item, index, titleHits };
    })
    .filter((entry): entry is { item: GuideSearchItem; index: number; titleHits: number } => entry !== null);
  scored.sort((a, b) => b.titleHits - a.titleHits || a.index - b.index);
  return scored.map((entry) => entry.item);
}

function Card({ item, englishTag, showGroup }: { item: GuideSearchItem; englishTag: string; showGroup: boolean }) {
  return (
    <li lang={item.lang} className="rounded-card border border-line bg-surface p-5 shadow-card">
      {showGroup ? (
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-brand-action">
          {item.group}
          {item.lang === "en" ? ` · ${englishTag}` : ""}
        </p>
      ) : null}
      <p className="text-xl font-bold tracking-tight text-navy">
        <Link href={`/guias/${item.slug}`} className="underline decoration-line underline-offset-4">
          {item.title}
        </Link>
      </p>
      <p className="mt-2 text-sm leading-6 text-muted">{item.description}</p>
    </li>
  );
}

/**
 * The search box above the guides and articles. With an empty query the children (the grouped
 * list, rendered on the server) are shown as they are; with a query, the matching items only.
 */
export function GuideSearch({ items, locale, children }: { items: GuideSearchItem[]; locale: UiLocale; children: React.ReactNode }) {
  const text = { ...guidesText[locale].search, englishTag: guidesText[locale].englishTag };
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);
  const results = useMemo(() => searchGuides(items, deferred), [items, deferred]);
  const searching = normalizeSearch(deferred) !== "";

  return (
    <div className="space-y-8">
      <div role="search">
        <label htmlFor="guide-search" className="text-sm font-semibold text-navy">
          {text.label}
        </label>
        <div className="relative mt-2">
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted" />
          <input
            id="guide-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setQuery("");
            }}
            placeholder={text.placeholder}
            autoComplete="off"
            className="h-12 w-full appearance-none rounded-control [&::-webkit-search-cancel-button]:appearance-none border border-line bg-surface pr-12 pl-12 text-base text-navy shadow-card placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={text.clear}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1.5 text-muted hover:bg-cream"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          ) : null}
        </div>
        <p aria-live="polite" className="mt-2 min-h-5 text-sm text-muted">
          {searching ? (results.length > 0 ? text.results(results.length) : text.empty) : ""}
        </p>
      </div>

      {searching ? (
        <ul className="space-y-4">
          {results.map((item) => (
            <Card key={item.slug} item={item} englishTag={text.englishTag} showGroup />
          ))}
        </ul>
      ) : (
        children
      )}
    </div>
  );
}
