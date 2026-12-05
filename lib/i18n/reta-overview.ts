import type { UiLocale } from "@/lib/i18n/locale";

export type RetaOverviewText = {
  label: string;
  perMonth: string;
  bracketLine: (table: string, income: string) => string;
  reduced: (bracket: number) => string;
  general: (bracket: number) => string;
  perYear: string;
  upTo: (amount: string) => string;
  higherBase: string;
  scaleTitle: string;
  scaleHint: string;
  scaleReduced: string;
  scaleGeneral: string;
  youAreHere: string;
  rangeOf: (from: string, to: string | null) => string;
  flowTitle: string;
  net: string;
  contributions: string;
  deduction: (percent: number) => string;
  yearly: string;
  monthly: string;
  fromMovements: string;
  missing: string;
  change: string;
  detailsForm: string;
  detailsFormHint: string;
  detailsBefore: string;
};

export const retaOverviewText: Record<UiLocale, RetaOverviewText> = {
  en: {
    label: "Your estimated contribution",
    perMonth: "/month",
    bracketLine: (table, income) => `${table}, for a monthly income of ${income}`,
    reduced: (bracket) => `Reduced table, bracket ${bracket}`,
    general: (bracket) => `General table, bracket ${bracket}`,
    perYear: "Over the year",
    upTo: (amount) => `Up to ${amount}/month`,
    higherBase: "if you choose the highest base of your bracket",
    scaleTitle: "Where you are on the 2026 scale",
    scaleHint: "Each bar is a bracket and its lowest monthly contribution. The higher the income, the higher the bracket.",
    scaleReduced: "Reduced",
    scaleGeneral: "General",
    youAreHere: "You",
    rangeOf: (from, to) => (to ? `Monthly income from ${from} to ${to}` : `Monthly income over ${from}`),
    flowTitle: "How NEVIO gets your monthly income",
    net: "Net result of the year",
    contributions: "Contributions added back",
    deduction: (percent) => `Generic expenses (${percent}%)`,
    yearly: "Yearly income",
    monthly: "Monthly income",
    fromMovements: "From your 2026 business movements so far. Seguridad Social adjusts it at the end of the year.",
    missing: "Mark your business movements with their VAT details and NEVIO places you on the scale.",
    change: "Try other figures",
    detailsForm: "Try other figures",
    detailsFormHint: "Expected income for the whole year, company partner",
    detailsBefore: "Before you rely on this estimate",
  },
  es: {
    label: "Tu cuota estimada",
    perMonth: "/mes",
    bracketLine: (table, income) => `${table}, para un rendimiento de ${income} al mes`,
    reduced: (bracket) => `Tabla reducida, tramo ${bracket}`,
    general: (bracket) => `Tabla general, tramo ${bracket}`,
    perYear: "En el año",
    upTo: (amount) => `Hasta ${amount}/mes`,
    higherBase: "si eliges la base más alta de tu tramo",
    scaleTitle: "Dónde estás en la escala de 2026",
    scaleHint: "Cada barra es un tramo con su cuota mínima al mes. Cuanto más rendimiento, más alto el tramo.",
    scaleReduced: "Reducida",
    scaleGeneral: "General",
    youAreHere: "Tú",
    rangeOf: (from, to) => (to ? `Rendimiento mensual de ${from} a ${to}` : `Rendimiento mensual de más de ${from}`),
    flowTitle: "Cómo calcula NEVIO tu rendimiento mensual",
    net: "Rendimiento neto del año",
    contributions: "Cuotas pagadas, que se suman",
    deduction: (percent) => `Gastos genéricos (${percent} %)`,
    yearly: "Rendimiento anual",
    monthly: "Rendimiento mensual",
    fromMovements: "Con tus movimientos de actividad de 2026 hasta hoy. La Seguridad Social lo regulariza a final de año.",
    missing: "Marca tus movimientos de actividad con sus datos de IVA y NEVIO te sitúa en la escala.",
    change: "Probar otras cifras",
    detailsForm: "Probar otras cifras",
    detailsFormHint: "Rendimiento previsto del año, socio de sociedad",
    detailsBefore: "Antes de fiarte de esta estimación",
  },
};
