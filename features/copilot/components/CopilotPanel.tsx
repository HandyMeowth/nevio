"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { AssistantBubble, ChatFrame, SuggestionChip, TypingBubble, UserBubble } from "@/features/copilot/components/ChatParts";
import { copilotDailyLimit, copilotQuestionMaxLength } from "@/features/copilot/prompt";
import { askCopilotAction, setAiConsentAction, type AskState, type ConsentState } from "@/features/copilot/services/actions";
import { copilotText } from "@/lib/i18n/copilot";
import { uiLocale } from "@/lib/i18n/locale";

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
        <Button type="submit" disabled={pending}>
          {pending ? t.saving : t.agree}
        </Button>
      </form>
    </Card>
  );
}

export function AskCard({ locale, usedToday }: { locale: string; usedToday: number }) {
  const t = copilotText[uiLocale(locale)];
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState("");
  const [state, formAction, pending] = useActionState(askCopilotAction, askIdle);
  const [consentState, consentAction, consentPending] = useActionState(setAiConsentAction, consentIdle);
  const remaining = state.status === "answer" ? state.remaining : Math.max(copilotDailyLimit - usedToday, 0);
  // The conversation of this visit. Every answer stays on screen, newest last.
  const [history, setHistory] = useState<{ question: string; answer: string }[]>([]);
  const [lastState, setLastState] = useState<AskState>(askIdle);
  if (state !== lastState) {
    setLastState(state);
    if (state.status === "answer") {
      setHistory((before) => [...before, { question: state.question, answer: state.answer }]);
      setQuestion("");
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <ChatFrame
        status={t.remaining(remaining, copilotDailyLimit)}
        footer={
          <form action={formAction} onSubmit={() => setAsking(question)} className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{t.examplesTitle}</p>
            <div className="flex flex-wrap gap-2">
              {t.examples.map((example) => (
                <SuggestionChip key={example} onClick={() => setQuestion(example)} disabled={pending}>
                  {example}
                </SuggestionChip>
              ))}
            </div>
            <label className="sr-only" htmlFor="question">
              {t.questionLabel}
            </label>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <Textarea
                id="question"
                name="question"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                maxLength={copilotQuestionMaxLength}
                required
                rows={2}
                placeholder={t.questionLabel}
                aria-describedby="question-hint"
                className="flex-1"
              />
              <Button type="submit" disabled={pending || remaining === 0}>
                {pending ? t.asking : t.ask}
              </Button>
            </div>
            <p id="question-hint" className="text-xs leading-5 text-muted">
              {t.questionHint(copilotQuestionMaxLength)}
            </p>
            {state.status === "error" ? (
              <p className="text-sm text-danger" role="alert">
                {t.errors[state.code]}
              </p>
            ) : null}
          </form>
        }
      >
        {history.length === 0 && !pending ? <p className="mx-auto max-w-sm py-10 text-center text-sm leading-6 text-muted">{t.emptyChat}</p> : null}
        {history.map((item, index) => (
          <div key={index} className="space-y-3">
            <UserBubble>{item.question}</UserBubble>
            <AssistantBubble>{item.answer}</AssistantBubble>
          </div>
        ))}
        {pending ? (
          <div className="space-y-3">
            {asking ? <UserBubble>{asking}</UserBubble> : null}
            <TypingBubble label={t.asking} />
          </div>
        ) : null}
      </ChatFrame>
      <p className="text-sm leading-6 text-muted">{t.answerNote}</p>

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
