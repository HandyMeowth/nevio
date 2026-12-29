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
  /** `partner` and `waysUrl` name the three ways to file: yourself, the partner gestoría, your own gestor. */
  body: (parts: { models: string; quarter: number; year: number; dueOn: string; days: number; calendarUrl: string; partner: string; partnerPercent: number; waysUrl: string }) => string;
  action: string;
};

export const remindersText: Record<UiLocale, RemindersText> = {
  en: {
    title: "Email reminders",
    intro: "NEVIO can write to you 15 days and 3 days before each filing deadline, when the Renta campaign opens and 10 days before it ends, and when a rule behind your figures changes. The emails give the date, the returns due and what changed. They contain no amount.",
    on: (email) => `Reminders are on. They go to ${email}.`,
    off: "Reminders are off.",
    turnOn: "Turn reminders on",
    turnOff: "Turn reminders off",
    saving: "Saving…",
    failed: "It could not be saved. Try again.",
    subject: (days, quarter, year, models) => `${days} days left to file Q${quarter} ${year} (${models})`,
    body: ({ models, quarter, year, dueOn, days, calendarUrl, partner, partnerPercent, waysUrl }) =>
      [
        "Hello,",
        `The window to file ${models} for quarter ${quarter} of ${year} closes on ${dueOn}. ${days} days are left.`,
        "In NEVIO you can check your estimate and download the file to import on the AEAT site.",
        `There are three ways to file: yourself with that file; through ${partner}, our partner gestoría and an AEAT Colaborador Social, at ${partnerPercent}% off for NEVIO customers; or with your own gestor, by sending them the quarter's dossier. A one-minute video shows the three: ${waysUrl}`,
        "NEVIO files nothing for you, and its figures are estimates. Check every box before you file.",
        `To stop these reminders, turn them off here: ${calendarUrl}`,
      ].join("\n\n"),
    action: "See my figures",
  },
  es: {
    title: "Recordatorios por email",
    intro: "NEVIO puede escribirte 15 días y 3 días antes de cada plazo de presentación, cuando empieza la campaña de la Renta y 10 días antes de que acabe, y cuando cambia una regla que hay detrás de tus cifras. Los correos indican la fecha, los modelos que vencen y qué ha cambiado. No contienen ningún importe.",
    on: (email) => `Los recordatorios están activados. Llegan a ${email}.`,
    off: "Los recordatorios están desactivados.",
    turnOn: "Activar los recordatorios",
    turnOff: "Desactivar los recordatorios",
    saving: "Guardando…",
    failed: "No se ha podido guardar. Inténtalo de nuevo.",
    subject: (days, quarter, year, models) => `Quedan ${days} días para presentar el ${quarter}T de ${year} (${models})`,
    body: ({ models, quarter, year, dueOn, days, calendarUrl, partner, partnerPercent, waysUrl }) =>
      [
        "Hola:",
        `El plazo para presentar ${models} del trimestre ${quarter} de ${year} termina el ${dueOn}. Quedan ${days} días.`,
        "En NEVIO puedes revisar tu estimación y descargar el fichero para importarlo en la Sede de la AEAT.",
        `Tienes tres maneras de presentar: tú mismo con ese fichero; a través de ${partner}, gestoría colaboradora y Colaborador Social de la AEAT, con un ${partnerPercent} % de descuento para clientes de NEVIO; o con tu propio gestor, enviándole el dossier del trimestre. Un vídeo de un minuto enseña las tres: ${waysUrl}`,
        "NEVIO no presenta nada por ti, y sus cifras son estimaciones. Revisa cada casilla antes de presentar.",
        `Para dejar de recibir estos recordatorios, desactívalos aquí: ${calendarUrl}`,
      ].join("\n\n"),
    action: "Ver mis cifras",
  },
};

/** "Modelos 111, 130 and 303" / "los Modelos 111, 130 y 303". */
export function modelsLabel(models: readonly string[], locale: UiLocale): string {
  if (models.length === 1) {
    return locale === "es" ? `el Modelo ${models[0]}` : `Modelo ${models[0]}`;
  }
  const head = models.slice(0, -1).join(", ");
  const last = models[models.length - 1];
  return locale === "es" ? `los Modelos ${head} y ${last}` : `Modelos ${head} and ${last}`;
}

export type RuleAlertsText = {
  subject: (count: number) => string;
  body: (parts: { changes: readonly { date: string; title: string; effect: string }[]; calendarUrl: string }) => string;
  action: string;
};

/** The email sent when a rule NEVIO uses has changed. The same switch as the filing reminders turns it on. */
export const ruleAlertsText: Record<UiLocale, RuleAlertsText> = {
  en: {
    subject: (count) => (count === 1 ? "A rule NEVIO uses has changed" : `${count} rules NEVIO uses have changed`),
    body: ({ changes, calendarUrl }) =>
      [
        "Hello,",
        changes.length === 1 ? "A rule behind your figures has changed." : "Some rules behind your figures have changed.",
        ...changes.map((change) => `${change.date} — ${change.title}\nWhat NEVIO did: ${change.effect}`),
        "NEVIO estimates. It files nothing and gives no tax advice.",
        `To stop these emails, turn them off here: ${calendarUrl}`,
      ].join("\n\n"),
    action: "See every rule",
  },
  es: {
    subject: (count) => (count === 1 ? "Ha cambiado una regla que usa NEVIO" : `Han cambiado ${count} reglas que usa NEVIO`),
    body: ({ changes, calendarUrl }) =>
      [
        "Hola:",
        changes.length === 1 ? "Ha cambiado una regla que hay detrás de tus cifras." : "Han cambiado algunas reglas que hay detrás de tus cifras.",
        ...changes.map((change) => `${change.date} — ${change.title}\nQué ha hecho NEVIO: ${change.effect}`),
        "NEVIO estima. No presenta nada y no da asesoramiento fiscal.",
        `Para dejar de recibir estos correos, desactívalos aquí: ${calendarUrl}`,
      ].join("\n\n"),
    action: "Ver todas las reglas",
  },
};

type RentaReminderText = {
  subject: (kind: "opens" | "closing", year: number) => string;
  body: (parts: { kind: "opens" | "closing"; year: number; endsOn: string; calendarUrl: string }) => string;
  pushTitle: (kind: "opens" | "closing", year: number) => string;
  pushBody: (kind: "opens" | "closing", endsOn: string) => string;
  action: string;
};

export const rentaReminderText: Record<UiLocale, RentaReminderText> = {
  en: {
    subject: (kind, year) => (kind === "opens" ? `The ${year} Renta campaign opens today` : `10 days left to file your ${year} Renta`),
    body: ({ kind, year, endsOn, calendarUrl }) =>
      [
        "Hello,",
        kind === "opens"
          ? `The campaign for the ${year} income tax return (Renta) opens today. You can file until ${endsOn}.`
          : `The campaign for the ${year} income tax return (Renta) ends on ${endsOn}. 10 days are left.`,
        "In NEVIO you have your estimate and the steps to follow in Renta Web, menu by menu. Compare it with the AEAT draft before you confirm it.",
        "If you pay by direct debit, the AEAT closes that option a few days before the end of the campaign.",
        "NEVIO files nothing for you, and its figures are estimates.",
        `To stop these reminders, turn them off here: ${calendarUrl}`,
      ].join("\n\n"),
    pushTitle: (kind, year) => (kind === "opens" ? `Renta ${year}: the campaign opens today` : `Renta ${year}: 10 days left`),
    pushBody: (kind, endsOn) => (kind === "opens" ? `You can file until ${endsOn}. Your estimate is in NEVIO.` : `Last day: ${endsOn}. Your estimate is in NEVIO.`),
    action: "See my Renta",
  },
  es: {
    subject: (kind, year) => (kind === "opens" ? `Hoy empieza la campaña de la Renta ${year}` : `Quedan 10 días para presentar la Renta ${year}`),
    body: ({ kind, year, endsOn, calendarUrl }) =>
      [
        "Hola:",
        kind === "opens"
          ? `Hoy empieza la campaña de la declaración de la Renta ${year}. Puedes presentarla hasta el ${endsOn}.`
          : `La campaña de la declaración de la Renta ${year} termina el ${endsOn}. Quedan 10 días.`,
        "En NEVIO tienes tu estimación y los pasos a seguir en Renta Web, menú a menú. Compárala con el borrador de la AEAT antes de confirmarlo.",
        "Si pagas con domiciliación, la AEAT cierra esa opción unos días antes del final de la campaña.",
        "NEVIO no presenta nada por ti, y sus cifras son estimaciones.",
        `Para dejar de recibir estos recordatorios, desactívalos aquí: ${calendarUrl}`,
      ].join("\n\n"),
    pushTitle: (kind, year) => (kind === "opens" ? `Renta ${year}: hoy empieza la campaña` : `Renta ${year}: quedan 10 días`),
    pushBody: (kind, endsOn) => (kind === "opens" ? `Puedes presentarla hasta el ${endsOn}. Tu estimación está en NEVIO.` : `Último día: ${endsOn}. Tu estimación está en NEVIO.`),
    action: "Ver mi Renta",
  },
};
