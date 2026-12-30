"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * A folded section for the long detail of a tax page. A link to `#id` opens it, in every browser,
 * so the summary cards above can point at the figures behind them.
 */
export function DetailsSection({ id, title, hint, defaultOpen = false, repeatsTitle = false, children }: { id: string; title: string; hint?: string; defaultOpen?: boolean; /** The card inside opens with the same title: it is kept for screen readers and not shown twice. */ repeatsTitle?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    // Opens when the link points at the section or at something inside it, such as #aeat-file.
    const openIfTargeted = () => {
      const hash = window.location.hash.slice(1);
      const target = hash ? document.getElementById(hash) : null;
      if (ref.current && target && (target === ref.current || ref.current.contains(target))) {
        ref.current.open = true;
        if (target !== ref.current) {
          target.scrollIntoView({ block: "start" });
        }
      }
    };
    openIfTargeted();
    window.addEventListener("hashchange", openIfTargeted);
    return () => window.removeEventListener("hashchange", openIfTargeted);
  }, [id]);
  return (
    <details ref={ref} id={id} open={defaultOpen} className="group scroll-mt-6 rounded-card border border-line bg-surface shadow-card">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-card px-5 py-4 hover:bg-brand-soft/40 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-base font-semibold text-navy">{title}</span>
          {hint ? <span className="mt-0.5 block text-sm text-muted">{hint}</span> : null}
        </span>
        <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className={`border-t border-line p-3 sm:p-4 [&>*]:shadow-none${repeatsTitle ? " [&_h2:first-of-type]:sr-only" : ""}`}>{children}</div>
    </details>
  );
}
