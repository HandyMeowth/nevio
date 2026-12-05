import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ArrowRight, Sparkles } from "lucide-react";

/** The pieces of the NEVIO AI conversation, shared by the app and the demo so both look the same. */
export function ChatFrame({ children, footer, status }: { children: ReactNode; footer: ReactNode; status?: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-card border border-line bg-surface shadow-card">
      <div className="flex items-center justify-between gap-3 bg-navy px-5 py-3.5">
        <span className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-action text-white">
            <Sparkles aria-hidden="true" className="h-4 w-4" />
          </span>
          <span className="text-sm font-semibold text-white">NEVIO AI</span>
        </span>
        {status ? <span className="text-xs text-white/65">{status}</span> : null}
      </div>
      <div className="min-h-[18rem] space-y-4 bg-paper/40 px-4 py-5 sm:px-5" aria-live="polite">
        {children}
      </div>
      <div className="space-y-3 border-t border-line px-4 py-4 sm:px-5">{footer}</div>
    </section>
  );
}

export function UserBubble({ children }: { children: ReactNode }) {
  return <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-brand-action px-4 py-2.5 text-sm leading-6 text-white shadow-card">{children}</p>;
}

export type ChatFigure = { label: string; value: string; tone?: "brand" | "coral" | "sage" };

const figureTones = { brand: "bg-brand-soft text-brand-action", coral: "bg-coral-soft text-coral-ink", sage: "bg-sage-soft text-sage-ink" };

export function AssistantBubble({ children, figures, link }: { children: ReactNode; figures?: readonly ChatFigure[]; link?: { href: string; label: string } }) {
  return (
    <div className="flex max-w-[92%] items-start gap-2.5">
      <span aria-hidden="true" className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-navy text-white">
        <Sparkles className="h-3.5 w-3.5" />
      </span>
      <div className="min-w-0 rounded-2xl rounded-tl-sm border border-line bg-surface px-4 py-3 shadow-card">
        <div className="whitespace-pre-wrap text-sm leading-6 text-ink">{children}</div>
        {figures && figures.length > 0 ? (
          <dl className="mt-3 grid gap-2 sm:grid-cols-3">
            {figures.map((figure) => (
              <div key={figure.label} className={`rounded-control px-3 py-2 ${figureTones[figure.tone ?? "brand"]}`}>
                <dt className="text-xs font-medium opacity-80">{figure.label}</dt>
                <dd className="text-base font-semibold tabular-nums">{figure.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {link ? (
          <Link href={link.href} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-action">
            {link.label}
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
          </Link>
        ) : null}
      </div>
    </div>
  );
}

export function TypingBubble({ label }: { label: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <span aria-hidden="true" className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-navy text-white">
        <Sparkles className="h-3.5 w-3.5" />
      </span>
      <p className="flex w-fit items-center gap-1.5 rounded-2xl rounded-tl-sm border border-line bg-surface px-4 py-3.5">
        <span className="sr-only">{label}</span>
        {[0, 1, 2].map((dot) => (
          <span key={dot} aria-hidden="true" className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${dot * 140}ms` }} />
        ))}
      </p>
    </div>
  );
}

export function SuggestionChip(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className="rounded-pill border border-line bg-surface px-3 py-2 text-left text-sm font-medium text-navy transition hover:border-brand-action/40 hover:bg-brand-soft disabled:opacity-50"
    />
  );
}
