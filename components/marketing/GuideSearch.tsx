"use client";

import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { guidesText } from "@/lib/i18n/guides";
import type { UiLocale } from "@/lib/i18n/locale";

export type GuideSearchItem = {
  slug: string;
  title: string;
  description: string;
  /** Group heading on the full list, and a tag on the results. */
  group: string;
  /** The tab the item belongs to. */
  groupKey: string;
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
  vivienda: ["housing", "home", "rent"],
  alquiler: ["rent"],
  piso: ["home", "rent"],
  padron: ["empadronamiento", "padron"],
  empadronarse: ["empadronamiento"],
  museo: ["museum"],
  museos: ["museum"],
  cultura: ["museum"],
  coworking: ["coworking"],
  ayuda: ["help", "support"],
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

function Card({ item, englishTag, read, showGroup }: { item: GuideSearchItem; englishTag: string; read: string; showGroup: boolean }) {
  return (
    <li lang={item.lang} className="group relative flex flex-col rounded-card border border-line bg-surface p-5 shadow-card transition hover:-translate-y-0.5 hover:border-brand-action/40">
      <p className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide text-brand-action">
        {showGroup ? <span>{item.group}</span> : null}
        {item.lang === "en" ? <span className="rounded-full bg-cream px-2 py-0.5 normal-case tracking-normal text-muted">{englishTag}</span> : null}
      </p>
      <p className="text-lg font-bold leading-snug tracking-tight text-navy">
        <Link href={`/guias/${item.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-line group-hover:underline-offset-4">
          {item.title}
        </Link>
      </p>
      <p className="mt-2 text-sm leading-6 text-muted">{item.description}</p>
      <span aria-hidden="true" className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold text-brand-action">
        {read}
        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
      </span>
    </li>
  );
}

export type GuideGroup = { key: string; label: string };

/**
 * The guides index: a search box, tabs by topic (a column on a wide screen, a row of chips on a
 * phone) and the cards. Every card is rendered on the server, so search engines see them all.
 */
export function GuideSearch({ items, groups, locale }: { items: GuideSearchItem[]; groups: GuideGroup[]; locale: UiLocale }) {
  const t = guidesText[locale];
  const text = { ...t.search, englishTag: t.englishTag };
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("all");
  const deferred = useDeferredValue(query);
  const searching = normalizeSearch(deferred) !== "";
  const inTab = useMemo(() => (tab === "all" ? items : items.filter((item) => item.groupKey === tab)), [items, tab]);
  const results = useMemo(() => searchGuides(inTab, deferred), [inTab, deferred]);
  const tabs = [{ key: "all", label: text.all }, ...groups].map((group) => ({
    ...group,
    count: group.key === "all" ? items.length : items.filter((item) => item.groupKey === group.key).length,
  }));

  useEffect(() => {
    const fromHash = window.location.hash.slice(1);
    // A shared link such as /guias#filing opens on that tab. The hash is only known in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (fromHash && groups.some((group) => group.key === fromHash)) setTab(fromHash);
  }, [groups]);

  function choose(key: string) {
    setTab(key);
    const url = key === "all" ? window.location.pathname + window.location.search : `#${key}`;
    window.history.replaceState(null, "", url);
  }

  const tabButton = (group: (typeof tabs)[number], vertical: boolean) => {
    const active = tab === group.key;
    return (
      <button
        key={group.key}
        type="button"
        role="tab"
        aria-selected={active}
        onClick={() => choose(group.key)}
        className={[
          "inline-flex shrink-0 items-center justify-between gap-2 rounded-control text-sm font-semibold transition",
          vertical ? "w-full px-3 py-2 text-left" : "h-9 rounded-full border px-4",
          active
            ? vertical
              ? "bg-brand-soft text-brand-action"
              : "border-brand-action bg-brand-action text-white"
            : vertical
              ? "text-ink hover:bg-cream"
              : "border-line bg-surface text-ink hover:bg-cream",
        ].join(" ")}
      >
        <span>{group.label}</span>
        <span className={["text-xs tabular-nums", active && !vertical ? "text-white/80" : "text-muted"].join(" ")}>{group.count}</span>
      </button>
    );
  };

  const shownGroups = tab === "all" ? groups : groups.filter((group) => group.key === tab);

  return (
    <div className="lg:grid lg:grid-cols-[220px_1fr] lg:gap-10">
      <nav aria-label={text.topics} className="hidden lg:block">
        <div className="sticky top-6 space-y-1" role="tablist" aria-orientation="vertical">
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-muted">{text.topics}</p>
          {tabs.map((group) => tabButton(group, true))}
        </div>
      </nav>

      <div className="min-w-0 space-y-6">
        <div role="search" className="sticky top-0 z-10 -mx-5 bg-background/95 px-5 pb-3 pt-3 backdrop-blur sm:-mx-8 sm:px-8 lg:static lg:mx-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
          <label htmlFor="guide-search" className="sr-only">
            {text.label}
          </label>
          <div className="relative">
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
              aria-label={text.label}
              autoComplete="off"
              className="h-12 w-full appearance-none rounded-control border border-line bg-surface pr-12 pl-12 text-base text-navy shadow-card placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand [&::-webkit-search-cancel-button]:appearance-none"
            />
            {query ? (
              <button type="button" onClick={() => setQuery("")} aria-label={text.clear} className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1.5 text-muted hover:bg-cream">
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            ) : null}
          </div>
          <div role="tablist" aria-label={text.topics} className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:hidden">
            {tabs.map((group) => tabButton(group, false))}
          </div>
        </div>

        <p aria-live="polite" className="text-sm text-muted">
          {searching ? (results.length > 0 ? text.results(results.length) : text.empty) : ""}
        </p>

        {searching ? (
          <ul className="grid gap-4 md:grid-cols-2">
            {results.map((item) => (
              <Card key={item.slug} item={item} englishTag={text.englishTag} read={text.read} showGroup />
            ))}
          </ul>
        ) : (
          shownGroups.map((group) => {
            const list = items.filter((item) => item.groupKey === group.key);
            if (list.length === 0) return null;
            return (
              <section key={group.key} aria-labelledby={`group-${group.key}`} className="scroll-mt-24">
                <h2 id={`group-${group.key}`} className="flex items-baseline gap-2 text-2xl font-bold tracking-tight text-navy">
                  {group.label}
                  <span className="text-sm font-medium text-muted">{list.length}</span>
                </h2>
                <ul className="mt-4 grid gap-4 md:grid-cols-2">
                  {list.map((item) => (
                    <Card key={item.slug} item={item} englishTag={text.englishTag} read={text.read} showGroup={false} />
                  ))}
                </ul>
              </section>
            );
          })
        )}
      </div>
    </div>
  );
}
