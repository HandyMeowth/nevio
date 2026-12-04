"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { buttonClassName } from "@/components/ui/button";
import { demoText } from "@/lib/i18n/demo";
import type { UiLocale } from "@/lib/i18n/locale";

export type ChatTurn = { question: string; answer: string };

type Shown = { question: string; answer: string; done: boolean };

const typingPause = 520;
const charactersPerTick = 2;
const tickMs = 18;

/**
 * The assistant, played rather than described: a question lands, NEVIO AI writes, the answer
 * appears. The answers are written beforehand from Ana's own figures, so nothing is invented
 * here and no model is called.
 */
export function DemoChat({ turns, locale }: { turns: readonly ChatTurn[]; locale: UiLocale }) {
  const t = demoText[locale].chat;
  const [shown, setShown] = useState<Shown[]>([]);
  const [typing, setTyping] = useState(false);
  const [partial, setPartial] = useState("");
  const [asked, setAsked] = useState<readonly number[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const reduced = useMemo(
    () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  const clearTimers = useCallback(() => {
    for (const timer of timers.current) {
      clearTimeout(timer);
    }
    timers.current = [];
  }, []);

  const ask = useCallback(
    (index: number) => {
      const turn = turns[index];
      if (!turn || typing) {
        return;
      }
      clearTimers();
      setAsked((before) => (before.includes(index) ? before : [...before, index]));
      setShown((before) => [...before, { question: turn.question, answer: turn.answer, done: false }]);
      if (reduced) {
        setShown((before) => before.map((item, position) => (position === before.length - 1 ? { ...item, done: true } : item)));
        return;
      }
      setTyping(true);
      setPartial("");
      timers.current.push(
        setTimeout(() => {
          setTyping(false);
          let written = 0;
          const write = () => {
            written += charactersPerTick;
            setPartial(turn.answer.slice(0, written));
            if (written < turn.answer.length) {
              timers.current.push(setTimeout(write, tickMs));
              return;
            }
            setShown((before) => before.map((item, position) => (position === before.length - 1 ? { ...item, done: true } : item)));
            setPartial("");
          };
          write();
        }, typingPause),
      );
    },
    [clearTimers, reduced, turns, typing],
  );

  // The first exchange plays on its own, so the screen is a conversation at first glance.
  useEffect(() => {
    const start = setTimeout(() => ask(0), 400);
    return () => {
      clearTimeout(start);
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const replay = () => {
    clearTimers();
    setTyping(false);
    setPartial("");
    setShown([]);
    setAsked([]);
    timers.current.push(setTimeout(() => ask(0), 200));
  };

  const left = turns.map((turn, index) => ({ turn, index })).filter((item) => !asked.includes(item.index));

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-2.5 border-b border-line bg-sidebar px-5 py-3">
        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-brand-action" />
        <span className="text-sm font-semibold text-white">NEVIO AI</span>
      </div>

      <div className="min-h-[18rem] space-y-4 px-5 py-5" aria-live="polite">
        {shown.map((item, index) => (
          <div key={`${item.question}-${index}`} className="space-y-3">
            <p className="ml-auto max-w-[85%] w-fit rounded-2xl rounded-br-sm bg-brand-action px-4 py-2.5 text-sm leading-6 text-white">
              {item.question}
            </p>
            {item.done || index < shown.length - 1 ? (
              <p className="max-w-[90%] rounded-2xl rounded-bl-sm bg-paper px-4 py-2.5 text-sm leading-6 text-ink">{item.answer}</p>
            ) : typing ? (
              <p className="flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-sm bg-paper px-4 py-3 text-sm text-muted">
                <span className="sr-only">{t.typing}</span>
                {[0, 1, 2].map((dot) => (
                  <span
                    key={dot}
                    aria-hidden="true"
                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted"
                    style={{ animationDelay: `${dot * 140}ms` }}
                  />
                ))}
              </p>
            ) : (
              <p className="max-w-[90%] rounded-2xl rounded-bl-sm bg-paper px-4 py-2.5 text-sm leading-6 text-ink">
                {partial}
                <span aria-hidden="true" className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 animate-pulse bg-brand-action" />
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="space-y-3 border-t border-line px-5 py-4">
        {left.length > 0 ? (
          <>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{t.suggestionsTitle}</p>
            <div className="flex flex-wrap gap-2">
              {left.map((item) => (
                <button
                  key={item.index}
                  type="button"
                  onClick={() => ask(item.index)}
                  disabled={typing}
                  className="rounded-full border border-line bg-surface px-3 py-2 text-sm font-medium text-navy transition hover:bg-brand-soft disabled:opacity-50"
                >
                  {item.turn.question}
                </button>
              ))}
            </div>
          </>
        ) : (
          <button type="button" onClick={replay} className="text-sm font-semibold text-navy underline decoration-line underline-offset-4">
            {t.replay}
          </button>
        )}

        <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center">
          <p className="flex-1 rounded-control border border-line bg-paper px-4 py-2.5 text-sm text-muted">{t.placeholder}</p>
          <Link href="/sign-up" className={buttonClassName("primary")}>
            {t.cta}
          </Link>
        </div>
      </div>
    </Card>
  );
}
