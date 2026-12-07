import type { UiLocale } from "@/lib/i18n/locale";

/** Text of the Social Security and Calendar pages. Plain data, so client components can import it. */
export type SocialText = {
  reta: {
    eyebrow: string;
    banner: string;
    notAvailable: string;
    intro: string;
    beforeTitle: string;
    before: readonly string[];
    amountHint: string;
    lossAllowed: string;
    estimate: string;
    table: (table: "reduced" | "general", bracket: number) => string;
    contribution: (from: string, to: string) => string;
    detail: (baseFrom: string, baseTo: string, rate: string, year: number, calculated: string, jurisdiction: string) => string;
    incomeTitle: string;
    netEntered: string;
    contributionsAdded: string;
    sum: string;
    deduction: (percent: number) => string;
    yearly: string;
    monthly: string;
    rules: string;
    version: string;
    consulted: string;
    netIncome: string;
    contributions: string;
    partner: string;
    partnerHint: string;
    no: string;
    yes: string;
    estimating: string;
    submit: string;
  };
  calendar: {
    eyebrow: string;
    title: string;
    notAvailable: string;
    intro: string;
    notSelfEmployed: string;
    beforeTitle: string;
    beforeBody: string;
    upcoming: string;
    none: string;
    quarter: (quarter: number, year: number) => string;
    period: string;
    opens: string;
    due: string;
    timeLeft: string;
    days: (days: number) => string;
    shifted: string;
    computed: string;
    ruleVersion: string;
    sources: string;
    consulted: string;
    nextTitle: string;
    daysWord: (days: number) => string;
    dueOn: (date: string) => string;
    opensIn: (days: number) => string;
    windowOpen: string;
    opensLabel: string;
    dueLabel: string;
    timelineTitle: string;
    timelineHint: string;
    today: string;
    allDates: string;
    beforeShort: string;
  };
};

export const socialText: Record<UiLocale, SocialText> = {
  en: {
    reta: {
      eyebrow: "Social Security",
      banner: "This RETA range is an estimate and is not saved. NEVIO files nothing.",
      notAvailable: "This estimate is not available for your jurisdiction.",
      intro: "A contribution range for 2026, from the net result you enter. Nothing is saved.",
      beforeTitle: "Before you rely on this estimate",
      before: [
        "You choose the contribution base inside the range. This page shows the minimum and the maximum.",
        "Seguridad Social regularizes the contributions at the end of the year from the real income.",
        "Reductions such as the cuota reducida are not included.",
        "This is not advice.",
        "NEVIO takes no administrative step. Nothing is registered and nothing is paid.",
      ],
      amountHint: "European 1.234,56 or English 1,234.56. Use 0,00 or 0.00 if there is nothing to report.",
      lossAllowed: "A loss is allowed.",
      estimate: "Estimate",
      table: (table, bracket) => `${table === "reduced" ? "Reduced table" : "General table"}, bracket ${bracket}`,
      contribution: (from, to) => `Monthly contribution from ${from} to ${to}`,
      detail: (baseFrom, baseTo, rate, year, calculated, jurisdiction) =>
        `Contribution base from ${baseFrom} to ${baseTo}. Total rate ${rate}. ${year}, calculated ${calculated}. ${jurisdiction}. Nothing here is an official assessment.`,
      incomeTitle: "Income used for the bracket",
      netEntered: "Net result entered",
      contributionsAdded: "Contributions added back",
      sum: "Sum",
      deduction: (percent) => `Generic-expense deduction (${percent}%)`,
      yearly: "Yearly income for the bracket",
      monthly: "Monthly income for the bracket",
      rules: "Rules",
      version: "Version",
      consulted: "Consulted",
      netIncome: "Expected annual net result of the activities",
      contributions: "Social contributions already included in the year's expenses",
      partner: "Company partner",
      partnerHint: "A company partner uses the 3% deduction. The 90-day registration condition is not checked.",
      no: "No",
      yes: "Yes",
      estimating: "Estimating…",
      submit: "Estimate the contribution range",
    },
    calendar: {
      eyebrow: "Calendar",
      title: "Filing dates",
      notAvailable: "Filing dates are not available for your jurisdiction.",
      intro: "The deadlines of the returns you file, for the rest of this year and next year: 130 and 303, plus 111, 115 or 349 when your movements or invoices call for them.",
      notSelfEmployed: "No self-employment activity is saved on your profile. These dates are shown for information.",
      beforeTitle: "Before you rely on a date",
      beforeBody:
        "These dates concern self-employed people who file each quarter under direct estimation and the general VAT regime. NEVIO does not know whether you must file. This is not tax advice. NEVIO files nothing. Public holidays are not taken into account.",
      upcoming: "Upcoming dates",
      none: "No filing date remains in this year or the next.",
      quarter: (quarter, year) => `Quarter ${quarter} ${year}`,
      period: "Period",
      opens: "Opens",
      due: "Due",
      timeLeft: "Time left",
      days: (days) => (days === 0 ? "Due today" : days === 1 ? "1 day left" : `${days} days left`),
      shifted: "This date was shifted to the next working day.",
      computed: "This date is computed, official calendar not published yet.",
      ruleVersion: "Rule version",
      sources: "Official sources",
      consulted: "Consulted",
      nextTitle: "Next deadline",
      daysWord: (days) => (days === 1 ? "day left" : "days left"),
      dueOn: (date) => `Due ${date}`,
      opensIn: (days) => (days === 1 ? "The window opens tomorrow" : `The window opens in ${days} days`),
      windowOpen: "The window is open: you can file now",
      opensLabel: "Opens",
      dueLabel: "Due",
      timelineTitle: "The next 12 months",
      timelineHint: "Each purple bar is a filing window. The line marks today.",
      today: "Today",
      allDates: "All upcoming dates",
      beforeShort: "Before you rely on a date",
    },
  },
  es: {
    reta: {
      eyebrow: "Seguridad Social",
      banner: "Este tramo del RETA es una estimación y no se guarda. NEVIO no presenta nada.",
      notAvailable: "Esta estimación no está disponible para tu jurisdicción.",
      intro: "Un tramo de cotización para 2026, a partir del rendimiento neto que indiques. No se guarda nada.",
      beforeTitle: "Antes de fiarte de esta estimación",
      before: [
        "Tú eliges la base de cotización dentro del tramo. Esta página muestra el mínimo y el máximo.",
        "La Seguridad Social regulariza las cuotas al final del año según los rendimientos reales.",
        "No se incluyen reducciones como la cuota reducida.",
        "No es asesoramiento.",
        "NEVIO no hace ningún trámite. No se da de alta nada ni se paga nada.",
      ],
      amountHint: "Formato europeo 1.234,56 o inglés 1,234.56. Pon 0,00 si no hay nada que declarar.",
      lossAllowed: "Se admite una pérdida.",
      estimate: "Estimación",
      table: (table, bracket) => `${table === "reduced" ? "Tabla reducida" : "Tabla general"}, tramo ${bracket}`,
      contribution: (from, to) => `Cuota mensual de ${from} a ${to}`,
      detail: (baseFrom, baseTo, rate, year, calculated, jurisdiction) =>
        `Base de cotización de ${baseFrom} a ${baseTo}. Tipo total ${rate}. ${year}, calculado el ${calculated}. ${jurisdiction}. Nada de esto es una liquidación oficial.`,
      incomeTitle: "Rendimientos usados para el tramo",
      netEntered: "Rendimiento neto indicado",
      contributionsAdded: "Cuotas sumadas de nuevo",
      sum: "Suma",
      deduction: (percent) => `Deducción por gastos genéricos (${percent} %)`,
      yearly: "Rendimiento anual para el tramo",
      monthly: "Rendimiento mensual para el tramo",
      rules: "Reglas",
      version: "Versión",
      consulted: "Consultado el",
      netIncome: "Rendimiento neto anual previsto de las actividades",
      contributions: "Cuotas de Seguridad Social ya incluidas en los gastos del año",
      partner: "Autónomo societario",
      partnerHint: "Un autónomo societario aplica la deducción del 3 %. No se comprueba la condición de 90 días de alta.",
      no: "No",
      yes: "Sí",
      estimating: "Calculando…",
      submit: "Estimar el tramo de cotización",
    },
    calendar: {
      eyebrow: "Calendario",
      title: "Plazos de presentación",
      notAvailable: "Los plazos de presentación no están disponibles para tu jurisdicción.",
      intro: "Los plazos de los modelos que presentas, para el resto de este año y el año que viene: 130 y 303, y además 111, 115 o 349 cuando tus movimientos o facturas lo piden.",
      notSelfEmployed: "No hay ninguna actividad por cuenta propia guardada en tu perfil. Estas fechas se muestran a título informativo.",
      beforeTitle: "Antes de fiarte de una fecha",
      beforeBody:
        "Estas fechas son para autónomos que presentan cada trimestre en estimación directa y en el régimen general del IVA. NEVIO no sabe si estás obligado a presentar. No es asesoramiento fiscal. NEVIO no presenta nada. No se tienen en cuenta los festivos.",
      upcoming: "Próximas fechas",
      none: "No queda ningún plazo este año ni el siguiente.",
      quarter: (quarter, year) => `Trimestre ${quarter} de ${year}`,
      period: "Periodo",
      opens: "Se abre",
      due: "Vence",
      timeLeft: "Tiempo restante",
      days: (days) => (days === 0 ? "Vence hoy" : days === 1 ? "Queda 1 día" : `Quedan ${days} días`),
      shifted: "Esta fecha se trasladó al siguiente día hábil.",
      computed: "Esta fecha está calculada; el calendario oficial aún no se ha publicado.",
      ruleVersion: "Versión de la regla",
      sources: "Fuentes oficiales",
      consulted: "Consultado el",
      nextTitle: "Próximo plazo",
      daysWord: (days) => (days === 1 ? "día" : "días"),
      dueOn: (date) => `Vence el ${date}`,
      opensIn: (days) => (days === 1 ? "El plazo se abre mañana" : `El plazo se abre en ${days} días`),
      windowOpen: "El plazo está abierto: ya puedes presentar",
      opensLabel: "Se abre",
      dueLabel: "Vence",
      timelineTitle: "Los próximos 12 meses",
      timelineHint: "Cada barra morada es un plazo de presentación. La línea marca hoy.",
      today: "Hoy",
      allDates: "Todas las próximas fechas",
      beforeShort: "Antes de fiarte de una fecha",
    },
  },
};
