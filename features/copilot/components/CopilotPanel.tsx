"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { copilotDailyLimit, copilotQuestionMaxLength } from "@/features/copilot/prompt";
import { askCopilotAction, setAiConsentAction, type AskState, type ConsentState } from "@/features/copilot/services/actions";
import { copilotText } from "@/lib/i18n/copilot";
import { uiLocale } from "@/lib/i18n/locale";

const green = "bg-sage text-white hover:bg-sage-ink";
const askIdle: AskState = { status: "idle" };
const consentIdle: ConsentState = { status: "idle" };

export function ConsentCard({ locale }: { locale: string }) {
  const t = copilotText[uiLocale(locale)];
  const [state, formAction, pending] = useActionState(setAiConsentAction, consentIdle);
  return (
    <Card className="max-w-2xl space-y-5 p-5">
      <h2 className="text-xl font-semibold text-navy">{t.consentTitle}</h2>
      <p className="text-sm leading-6 text-ink">{t.consentIntro}</p>
      <div>
        <h3 className="text-sm font-semibold text-navy">{t.sentTitle}</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-ink">
          {t.sent.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="text-sm font-semibold text-navy">{t.notSentTitle}</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-ink">
          {t.notSent.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
      <p className="text-sm leading-6 text-muted">{t.consentProvider}</p>
      <p className="text-sm leading-6 text-muted">{t.consentLimits}</p>
      <form action={formAction} className="space-y-3">
        <input type="hidden" name="consent" value="yes" />
        {state.status === "error" ? (
          <p className="text-sm text-danger" role="alert">
            {t.consentFailed}
          </p>
        ) : null}
        <Button type="submit" disabled={pending} className={green}>
          {pending ? t.saving : t.agree}
        </Button>
      </form>
    </Card>
  );
}

export function AskCard({ locale, usedToday }: { locale: string; usedToday: number }) {
  const t = copilotText[uiLocale(locale)];
  const [question, setQuestion] = useState("");
  const [state, formAction, pending] = useActionState(askCopilotAction, askIdle);
  const [consentState, consentAction, consentPending] = useActionState(setAiConsentAction, consentIdle);
  const remaining = state.status === "answer" ? state.remaining : Math.max(copilotDailyLimit - usedToday, 0);

  return (
    <div className="max-w-2xl space-y-6">
      <Card className="space-y-4 p-5">
        <h2 className="text-xl font-semibold text-navy">{t.askTitle}</h2>
        <form action={formAction} className="space-y-3">
          <label className="block text-sm font-medium text-navy" htmlFor="question">
            {t.questionLabel}
            <Textarea
              id="question"
              name="question"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              maxLength={copilotQuestionMaxLength}
              required
              aria-describedby="question-hint"
              className="mt-2"
            />
          </label>
          <p id="question-hint" className="text-sm leading-6 text-muted">
            {t.questionHint(copilotQuestionMaxLength)}
          </p>
          <div>
            <p className="text-sm font-medium text-navy">{t.examplesTitle}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {t.examples.map((example) => (
                <Button key={example} type="button" variant="secondary" className="h-auto min-h-11 py-2 text-left font-normal" onClick={() => setQuestion(example)}>
                  {example}
                </Button>
              ))}
            </div>
          </div>
          {state.status === "error" ? (
            <p className="text-sm text-danger" role="alert">
              {t.errors[state.code]}
            </p>
          ) : null}
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={pending || remaining === 0} className={green}>
              {pending ? t.asking : t.ask}
            </Button>
            <p className="text-sm text-muted">{t.remaining(remaining, copilotDailyLimit)}</p>
          </div>
        </form>
      </Card>

      {state.status === "answer" ? (
        <Card className="space-y-3 p-5">
          <h2 className="text-xl font-semibold text-navy">{t.answerTitle}</h2>
          <p className="text-sm leading-6 text-muted">
            {t.yourQuestion}: {state.question}
          </p>
          <p className="whitespace-pre-wrap text-base leading-7 text-ink" role="status">
            {state.answer}
          </p>
          <p className="text-sm leading-6 text-muted">{t.answerNote}</p>
        </Card>
      ) : null}

      <form action={consentAction} className="space-y-2">
        <input type="hidden" name="consent" value="no" />
        <h2 className="text-sm font-semibold text-navy">{t.withdrawTitle}</h2>
        <p className="text-sm leading-6 text-muted">{t.withdrawNote}</p>
        {consentState.status === "error" ? (
          <p className="text-sm text-danger" role="alert">
            {t.consentFailed}
          </p>
        ) : null}
        <Button type="submit" variant="secondary" disabled={consentPending}>
          {consentPending ? t.saving : t.withdraw}
        </Button>
      </form>
    </div>
  );
}
