import type { UiLocale } from "@/lib/i18n/locale";

export type RemindersText = {
  title: string;
  intro: string;
  on: (email: string) => string;
  off: string;
  turnOn: string;
  turnOff: string;
  saving: string;
  failed: string;
  subject: (days: number, quarter: number, year: number, models: string) => string;
  body: (parts: { models: string; quarter: number; year: number; dueOn: string; days: number; taxesUrl: string; calendarUrl: string }) => string;
};

export const remindersText: Record<UiLocale, RemindersText> = {
  en: {
    title: "Email reminders",
    intro: "NEVIO can write to you 15 days and 3 days before each filing deadline, and when a rule behind your figures changes. The emails give the date, the returns due and what changed. They contain no amount.",
    on: (email) => `Reminders are on. They go to ${email}.`,
    off: "Reminders are off.",
    turnOn: "Turn reminders on",
    turnOff: "Turn reminders off",
    saving: "Saving…",
    failed: "It could not be saved. Try again.",
    subject: (days, quarter, year, models) => `${days} days left to file Q${quarter} ${year} (${models})`,
    body: ({ models, quarter, year, dueOn, days, taxesUrl, calendarUrl }) =>
      [
        "Hello,",
        `The window to file ${models} for quarter ${quarter} of ${year} closes on ${dueOn}. ${days} days are left.`,
        `In NEVIO you can check your estimate and download the file to import on the AEAT site:\n${taxesUrl}`,
        "NEVIO files nothing for you, and its figures are estimates. Check every box before you file.",
        `To stop these reminders, turn them off here:\n${calendarUrl}`,
      ].join("\n\n"),
  },
  es: {
    title: "Recordatorios por email",
    intro: "NEVIO puede escribirte 15 días y 3 días antes de cada plazo de presentación, y cuando cambia una regla que hay detrás de tus cifras. Los correos indican la fecha, los modelos que vencen y qué ha cambiado. No contienen ningún importe.",
    on: (email) => `Los recordatorios están activados. Llegan a ${email}.`,
    off: "Los recordatorios están desactivados.",
    turnOn: "Activar los recordatorios",
    turnOff: "Desactivar los recordatorios",
    saving: "Guardando…",
    failed: "No se ha podido guardar. Inténtalo de nuevo.",
    subject: (days, quarter, year, models) => `Quedan ${days} días para presentar el ${quarter}T de ${year} (${models})`,
    body: ({ models, quarter, year, dueOn, days, taxesUrl, calendarUrl }) =>
      [
        "Hola:",
        `El plazo para presentar ${models} del trimestre ${quarter} de ${year} termina el ${dueOn}. Quedan ${days} días.`,
        `En NEVIO puedes revisar tu estimación y descargar el fichero para importarlo en la Sede de la AEAT:\n${taxesUrl}`,
        "NEVIO no presenta nada por ti, y sus cifras son estimaciones. Revisa cada casilla antes de presentar.",
        `Para dejar de recibir estos recordatorios, desactívalos aquí:\n${calendarUrl}`,
      ].join("\n\n"),
  },
};

/** "Modelo 130 and Modelo 303" / "los Modelos 130 y 303". */
export function modelsLabel(models: readonly string[], locale: UiLocale): string {
  if (models.length === 1) {
    return locale === "es" ? `el Modelo ${models[0]}` : `Modelo ${models[0]}`;
  }
  return locale === "es" ? `los Modelos ${models.join(" y ")}` : models.map((model) => `Modelo ${model}`).join(" and ");
}

export type RuleAlertsText = {
  subject: (count: number) => string;
  body: (parts: { changes: readonly { date: string; title: string; effect: string }[]; rulesUrl: string; calendarUrl: string }) => string;
};

/** The email sent when a rule NEVIO uses has changed. The same switch as the filing reminders turns it on. */
export const ruleAlertsText: Record<UiLocale, RuleAlertsText> = {
  en: {
    subject: (count) => (count === 1 ? "A rule NEVIO uses has changed" : `${count} rules NEVIO uses have changed`),
    body: ({ changes, rulesUrl, calendarUrl }) =>
      [
        "Hello,",
        changes.length === 1 ? "A rule behind your figures has changed." : "Some rules behind your figures have changed.",
        ...changes.map((change) => `${change.date} — ${change.title}\nWhat NEVIO did: ${change.effect}`),
        `Every rule, with its official source and the day it was checked:\n${rulesUrl}`,
        "NEVIO estimates. It files nothing and gives no tax advice.",
        `To stop these emails, turn them off here:\n${calendarUrl}`,
      ].join("\n\n"),
  },
  es: {
    subject: (count) => (count === 1 ? "Ha cambiado una regla que usa NEVIO" : `Han cambiado ${count} reglas que usa NEVIO`),
    body: ({ changes, rulesUrl, calendarUrl }) =>
      [
        "Hola:",
        changes.length === 1 ? "Ha cambiado una regla que hay detrás de tus cifras." : "Han cambiado algunas reglas que hay detrás de tus cifras.",
        ...changes.map((change) => `${change.date} — ${change.title}\nQué ha hecho NEVIO: ${change.effect}`),
        `Todas las reglas, con su fuente oficial y el día en que se revisaron:\n${rulesUrl}`,
        "NEVIO estima. No presenta nada y no da asesoramiento fiscal.",
        `Para dejar de recibir estos correos, desactívalos aquí:\n${calendarUrl}`,
      ].join("\n\n"),
  },
};
