"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";

export type ShowcaseTab = { id: string; label: string; caption: string; href: string; panel: ReactNode };

/**
 * The real dashboard screens, with Ana's sample figures, one tab at a time. The panels are the
 * app's own components rendered on the server, so the home page always shows the panel as it is.
 */
export function PanelShowcase({ tabs, openLabel }: { tabs: readonly ShowcaseTab[]; openLabel: string }) {
  const [active, setActive] = useState(tabs[0]?.id ?? "");
  const current = tabs.find((tab) => tab.id === active) ?? tabs[0];
  if (!current) {
    return null;
  }
  return (
    <div>
      <div role="tablist" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={tab.id === current.id}
            aria-controls={`panel-${tab.id}`}
            onClick={() => setActive(tab.id)}
            className={`shrink-0 rounded-pill px-4 py-2 text-sm font-semibold transition ${
              tab.id === current.id ? "bg-navy text-white shadow-card" : "bg-surface text-navy ring-1 ring-line hover:bg-brand-soft"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="mt-4 overflow-hidden rounded-[1.5rem] border border-line bg-paper shadow-card">
        <div className="flex items-center gap-1.5 border-b border-line bg-surface px-4 py-2.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-coral/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-sage-ink/50" />
          <span className="ml-3 truncate rounded-pill bg-paper px-3 py-0.5 text-xs text-muted">nevio.stackedge.ai{current.href}</span>
        </div>
        {tabs.map((tab) => (
          <div key={tab.id} id={`panel-${tab.id}`} role="tabpanel" aria-labelledby={`tab-${tab.id}`} hidden={tab.id !== current.id} className="relative">
            <div className="pointer-events-none max-h-[34rem] overflow-hidden p-4 sm:p-6 [&_a]:pointer-events-none">{tab.panel}</div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-paper to-transparent" />
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-6 text-muted">{current.caption}</p>
        <Link href={current.href} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-action">
          {openLabel}
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
