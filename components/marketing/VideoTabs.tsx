"use client";

import { useState } from "react";

export type VideoTab = { id: string; label: string; src: string; poster: string; duration: string };

/**
 * One large player and a tab per film, so the two films do not compete side by side
 * (decided with Benoit, 9 December 2026). Nothing loads before the click.
 */
export function VideoTabs({ tabs }: { tabs: readonly VideoTab[] }) {
  const [active, setActive] = useState(tabs[0]?.id ?? "");
  const current = tabs.find((tab) => tab.id === active) ?? tabs[0];
  if (!current) {
    return null;
  }
  return (
    <div className="mx-auto max-w-4xl">
      <div role="tablist" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:justify-center">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`video-tab-${tab.id}`}
            aria-selected={tab.id === current.id}
            aria-controls="video-panel"
            onClick={() => setActive(tab.id)}
            className={`shrink-0 rounded-pill px-4 py-2 text-sm font-semibold transition ${
              tab.id === current.id ? "bg-navy text-white shadow-card" : "bg-surface text-navy ring-1 ring-line hover:bg-brand-soft"
            }`}
          >
            {tab.label}
            <span className={`ml-2 font-normal ${tab.id === current.id ? "text-white/70" : "text-muted"}`}>{tab.duration}</span>
          </button>
        ))}
      </div>
      <div id="video-panel" role="tabpanel" aria-labelledby={`video-tab-${current.id}`} className="mt-4 overflow-hidden rounded-3xl border border-line bg-navy shadow-card">
        {/* The key makes a new player per film, so switching never keeps the other film's position. */}
        <video
          key={current.src}
          src={current.src}
          poster={current.poster}
          controls
          preload="none"
          playsInline
          aria-label={current.label}
          className="aspect-video w-full"
        />
      </div>
    </div>
  );
}
