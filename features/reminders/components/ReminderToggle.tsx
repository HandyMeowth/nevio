"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { setRemindersAction, type ReminderState } from "@/features/reminders/services/actions";
import { uiLocale } from "@/lib/i18n/locale";
import { remindersText } from "@/lib/i18n/reminders";

const idle: ReminderState = { status: "idle" };

export function ReminderToggle({ locale, on, email }: { locale: string; on: boolean; email: string }) {
  const t = remindersText[uiLocale(locale)];
  const [state, action, pending] = useActionState(setRemindersAction, idle);
  return (
    <Card className="max-w-2xl space-y-3 p-5">
      <h2 className="text-xl font-bold tracking-tight text-navy">{t.title}</h2>
      <p className="text-sm leading-6 text-muted">{t.intro}</p>
      <p className={`text-sm font-medium leading-6 ${on ? "text-sage-ink" : "text-ink"}`}>{on ? t.on(email) : t.off}</p>
      <form action={action}>
        <input type="hidden" name="reminders" value={on ? "off" : "on"} />
        <Button type="submit" variant={on ? "secondary" : "primary"} disabled={pending}>
          {pending ? t.saving : on ? t.turnOff : t.turnOn}
        </Button>
      </form>
      {state.status === "error" ? (
        <p className="text-sm text-danger" role="alert">
          {t.failed}
        </p>
      ) : null}
    </Card>
  );
}
