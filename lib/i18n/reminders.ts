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
    intro: "NEVIO can write to you 15 days and 3 days before each filing deadline. The email gives the date and the returns due. It contains no amount.",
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
    intro: "NEVIO puede escribirte 15 días y 3 días antes de cada plazo de presentación. El correo indica la fecha y los modelos que vencen. No contiene ningún importe.",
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
