import { overviewMetrics } from "@/features/dashboard/metrics";
import type { periodPresets } from "@/features/finance/periods";
import { dashboardChecklist, jurisdictionNote, situationLabel, type ChecklistItem } from "@/features/profile/account";
import { countryName, registrationLabel } from "@/features/profile/options";
import type { UiLocale } from "@/lib/i18n/locale";

type Situation = { salaried: boolean; selfEmployed: boolean };
type PeriodPreset = (typeof periodPresets)[number];

export type OverviewText = {
  eyebrow: string;
  hello: (name: string) => string;
  taxJurisdiction: string;
  country: (code: string) => string;
  situation: (input: Situation) => string;
  jurisdictionNote: (code: string) => string;
  position: string;
  periodLabel: string;
  periodPresets: Record<PeriodPreset, string>;
  from: string;
  to: string;
  customHint: string;
  apply: string;
  invalidPeriod: string;
  suggestedNote: string;
  income: string;
  expenses: string;
  netCashFlow: string;
  incomeDetail: string;
  expensesDetail: string;
  netDetail: string;
  actualSuggested: string;
  actualEmpty: string;
  noTotal: string;
  noAmount: string;
  metric: (id: string, fallback: { label: string; detail: string }) => { label: string; detail: string };
  openTaxes: string;
  openSocialSecurity: string;
  estimateNoAmount: string;
  breakdownTitle: string;
  breakdownNote: string;
  taxSocial: string;
  refunds: string;
  financing: string;
  unlabeled: string;
  unlabeledTitle: string;
  movements: (count: number) => string;
  reviewUnlabeled: string;
  savedProfile: string;
  currencyAndZone: string;
  employment: string;
  employerNotNamed: string;
  enteredIncome: (value: string | null) => string;
  noSalaried: string;
  selfEmployment: string;
  registration: (status: string) => string;
  vatRegistered: (value: boolean | null) => string;
  noSelfEmployment: string;
  enteredIncomeNote: string;
  nextSteps: string;
  checklist: (input: Situation) => ChecklistItem[];
  stateLater: string;
  stateDone: string;
  stateOpen: string;
  edit: string;
  profileSettings: string;
  professionalDetails: string;
  setAside: {
    estimate: string;
    title: string;
    vat: (quarter: number, from: string, to: string, charged: string, paid: string) => string;
    incomeTax: (percent: number, income: string, expenses: string, withheld: string) => string;
    note: string;
    leftOut: string;
    link: string;
    vatLabel: string;
    incomeTaxLabel: string;
    quarterLabel: (quarter: number) => string;
    sinceLabel: string;
    how: string;
    modulesReserve: string;
    vatCaution: string;
  };
};

const spanishCountries: Record<string, string> = {
  ES: "España",
  FR: "Francia",
  DE: "Alemania",
  IT: "Italia",
  PT: "Portugal",
  NL: "Países Bajos",
  BE: "Bélgica",
  IE: "Irlanda",
  AT: "Austria",
  LU: "Luxemburgo",
};

const spanishRegistration: Record<string, string> = {
  not_registered: "sin alta",
  registered: "de alta",
  ended: "baja tramitada",
  unknown: "no lo sé",
};

const spanishMetrics: Record<string, { label: string; detail: string }> = {
  income: { label: "Ingresos", detail: "Sin ingresos confirmados." },
  expenses: { label: "Gastos", detail: "Sin gastos confirmados." },
  "cash-flow": { label: "Flujo de caja neto", detail: "Sin resumen de caja." },
  "tax-reserve": {
    label: "Reserva estimada para impuestos",
    detail: "Abre la estimación del Modelo 130 en la página Impuestos. Aquí no se muestra ningún importe.",
  },
  social: {
    label: "Cotizaciones sociales",
    detail: "Abre la estimación del RETA en la página Seguridad Social. Aquí no se muestra ningún importe.",
  },
};

const spanishChecklist: Record<string, { title: string; detail: (ready: boolean) => string; linkLabel?: string }> = {
  profile: { title: "Perfil guardado", detail: () => "Tu nombre, tu país y tu jurisdicción fiscal están guardados en tu cuenta." },
  professional: {
    title: "Situación profesional",
    detail: (ready) =>
      ready
        ? "Puedes editar los datos de empleo y de actividad por cuenta propia en Ajustes."
        : "Indica a NEVIO si trabajas por cuenta ajena, por cuenta propia o ambas.",
  },
  transactions: {
    title: "Movimientos",
    detail: () => "Importa un CSV del banco y corrige las categorías. Los totales de caja están en Resumen.",
    linkLabel: "Abrir movimientos",
  },
  documents: {
    title: "Documentos",
    detail: () => "Guarda facturas y tickets y asócialos a tus movimientos. NEVIO solo los lee cuando se lo pides.",
    linkLabel: "Abrir documentos",
  },
  taxes: {
    title: "Estimaciones de impuestos",
    detail: () => "Las estimaciones del Modelo 130 y del Modelo 303 están en Impuestos. Las fechas de presentación están en Calendario.",
    linkLabel: "Abrir impuestos",
  },
  copilot: {
    title: "NEVIO AI",
    detail: () => "Pregunta por las cifras que NEVIO ha calculado. Las explica y no calcula ningún impuesto.",
    linkLabel: "Abrir NEVIO AI",
  },
};

export const overviewText: Record<UiLocale, OverviewText> = {
  en: {
    eyebrow: "Overview",
    hello: (name) => `Hello, ${name}`,
    taxJurisdiction: "Tax jurisdiction",
    country: countryName,
    situation: situationLabel,
    jurisdictionNote,
    position: "Financial position",
    periodLabel: "Period",
    periodPresets: {
      "this-month": "This month",
      "last-month": "Last month",
      "this-quarter": "This quarter",
      "this-year": "This year",
      custom: "Custom range",
    },
    from: "From",
    to: "To",
    customHint: "Used when the period is a custom range.",
    apply: "Apply",
    invalidPeriod: "The period is invalid.",
    suggestedNote: "These totals include suggested categories that are not confirmed.",
    income: "Income",
    expenses: "Expenses",
    netCashFlow: "Net cash flow",
    incomeDetail: "Signed sum of income labels.",
    expensesDetail: "Signed sum of expense labels.",
    netDetail: "All movements in this period, except transfers between your own accounts.",
    actualSuggested: "Actual · includes suggested categories",
    actualEmpty: "Actual · empty",
    noTotal: "No total for this period.",
    noAmount: "No amount",
    metric: (_id, fallback) => fallback,
    openTaxes: "Open Taxes",
    openSocialSecurity: "Open Social Security",
    estimateNoAmount: "Estimate · no amount on this page",
    breakdownTitle: "How the net cash flow adds up",
    breakdownNote: "Bank movements by label. Transfers between your own accounts are left out. None of these is a tax figure.",
    taxSocial: "Tax and social payments",
    refunds: "Refunds",
    financing: "Financing",
    unlabeled: "Unlabeled",
    unlabeledTitle: "Unlabeled movements",
    movements: (count) => `${count} ${count === 1 ? "movement" : "movements"}`,
    reviewUnlabeled: "Review unlabeled transactions",
    savedProfile: "Saved profile",
    currencyAndZone: "Currency and time zone",
    employment: "Employment",
    employerNotNamed: "Employer not named",
    enteredIncome: (value) => `Entered gross annual income: ${value ?? "not provided"}.`,
    noSalaried: "No salaried record.",
    selfEmployment: "Self-employment",
    registration: (status) => `Registration: ${registrationLabel(status)}.`,
    vatRegistered: (value) => `VAT registered: ${value === true ? "Yes" : value === false ? "No" : "Not sure"}.`,
    noSelfEmployment: "No self-employment record.",
    enteredIncomeNote: "Entered income is not a calculated total, a tax estimate, or a due date.",
    nextSteps: "Next steps",
    checklist: dashboardChecklist,
    stateLater: "Later",
    stateDone: "Saved",
    stateOpen: "Open",
    edit: "Edit",
    profileSettings: "Profile settings",
    professionalDetails: "Professional details",
    setAside: {
      estimate: "Estimate",
      title: "To set aside",
      vat: (quarter, from, to, charged, paid) => `VAT of quarter ${quarter} (${from} – ${to}): charged ${charged} minus paid ${paid}`,
      incomeTax: (percent, income, expenses, withheld) =>
        `Income tax to set aside since 1 January: ${percent}% of receipts ${income} minus expenses ${expenses}, minus ${withheld} already withheld by clients`,
      note: "A prudent figure from the business movements with VAT details, not the payment on account itself: it applies neither the flat item for hard-to-document expenses nor the low-income reduction, so your Modelo 130 comes out the same or lower. It does not subtract what you already paid for earlier quarters or VAT credits, and it leaves out your monthly social contribution.",
      leftOut: "Business movements without VAT details, left out:",
      link: "See the full estimates",
      vatLabel: "VAT",
      incomeTaxLabel: "Income tax",
      quarterLabel: (quarter) => `Quarter ${quarter}`,
      sinceLabel: "Since 1 January",
      how: "How this is worked out",
      modulesReserve: "Under módulos NEVIO does not estimate your income tax. This reserve is the quarter's VAT only.",
      vatCaution: "The Modelo 303 is only right in the general VAT regime.",
    },
  },
  es: {
    eyebrow: "Resumen",
    hello: (name) => `Hola, ${name}`,
    taxJurisdiction: "Jurisdicción fiscal",
    country: (code) => spanishCountries[code] ?? countryName(code),
    situation: ({ salaried, selfEmployed }) =>
      salaried && selfEmployed
        ? "Por cuenta ajena y por cuenta propia"
        : salaried
          ? "Por cuenta ajena"
          : selfEmployed
            ? "Por cuenta propia"
            : "Situación profesional sin configurar",
    jurisdictionNote: (code) =>
      code === "ES"
        ? "España figura como tu jurisdicción fiscal. Las cifras de impuestos y de Seguridad Social son estimaciones para 2026, no liquidaciones oficiales."
        : "No hay reglas fiscales para esta jurisdicción. España es la primera jurisdicción cubierta.",
    position: "Situación financiera",
    periodLabel: "Periodo",
    periodPresets: {
      "this-month": "Este mes",
      "last-month": "El mes pasado",
      "this-quarter": "Este trimestre",
      "this-year": "Este año",
      custom: "Fechas a medida",
    },
    from: "Desde",
    to: "Hasta",
    customHint: "Se usa cuando el periodo es a medida.",
    apply: "Aplicar",
    invalidPeriod: "El periodo no es válido.",
    suggestedNote: "Estos totales incluyen categorías sugeridas que no has confirmado.",
    income: "Ingresos",
    expenses: "Gastos",
    netCashFlow: "Flujo de caja neto",
    incomeDetail: "Suma con signo de los movimientos etiquetados como ingreso.",
    expensesDetail: "Suma con signo de los movimientos etiquetados como gasto.",
    netDetail: "Todos los movimientos del periodo, salvo los traspasos entre tus propias cuentas.",
    actualSuggested: "Real · incluye categorías sugeridas",
    actualEmpty: "Real · vacío",
    noTotal: "Sin total para este periodo.",
    noAmount: "Sin importe",
    metric: (id, fallback) => spanishMetrics[id] ?? fallback,
    openTaxes: "Abrir Impuestos",
    openSocialSecurity: "Abrir Seguridad Social",
    estimateNoAmount: "Estimación · sin importe en esta página",
    breakdownTitle: "Cómo se compone el flujo de caja neto",
    breakdownNote: "Movimientos bancarios por etiqueta. Los traspasos entre tus propias cuentas quedan fuera. Ninguna de estas cifras es fiscal.",
    taxSocial: "Pagos de impuestos y cotizaciones",
    refunds: "Devoluciones",
    financing: "Financiación",
    unlabeled: "Sin etiqueta",
    unlabeledTitle: "Movimientos sin etiqueta",
    movements: (count) => `${count} ${count === 1 ? "movimiento" : "movimientos"}`,
    reviewUnlabeled: "Revisar los movimientos sin etiqueta",
    savedProfile: "Perfil guardado",
    currencyAndZone: "Moneda y zona horaria",
    employment: "Empleo",
    employerNotNamed: "Empleador sin nombre",
    enteredIncome: (value) => `Ingreso bruto anual indicado: ${value ?? "no indicado"}.`,
    noSalaried: "Sin empleo por cuenta ajena.",
    selfEmployment: "Actividad por cuenta propia",
    registration: (status) => `Alta: ${spanishRegistration[status] ?? status}.`,
    vatRegistered: (value) => `Registrado en IVA: ${value === true ? "sí" : value === false ? "no" : "no lo sé"}.`,
    noSelfEmployment: "Sin actividad por cuenta propia.",
    enteredIncomeNote: "El ingreso indicado no es un total calculado, ni una estimación de impuestos, ni una fecha de pago.",
    nextSteps: "Próximos pasos",
    checklist: (input) =>
      dashboardChecklist(input).map((item) => {
        const text = spanishChecklist[item.id];
        if (!text) {
          return item;
        }
        return {
          ...item,
          title: text.title,
          detail: text.detail(input.salaried || input.selfEmployed),
          ...(item.linkLabel && text.linkLabel ? { linkLabel: text.linkLabel } : {}),
        };
      }),
    stateLater: "Más adelante",
    stateDone: "Guardado",
    stateOpen: "Pendiente",
    edit: "Editar",
    profileSettings: "Ajustes del perfil",
    professionalDetails: "Datos profesionales",
    setAside: {
      estimate: "Estimación",
      title: "Para reservar",
      vat: (quarter, from, to, charged, paid) => `IVA del trimestre ${quarter} (${from} – ${to}): repercutido ${charged} menos soportado ${paid}`,
      incomeTax: (percent, income, expenses, withheld) =>
        `IRPF que conviene apartar desde el 1 de enero: ${percent} % de ingresos ${income} menos gastos ${expenses}, menos ${withheld} ya retenidos por tus clientes`,
      note: "Cifra prudente a partir de los movimientos de actividad con datos de IVA, no es el pago fraccionado: no aplica el forfait de gastos de difícil justificación ni la reducción por rendimientos bajos, así que tu Modelo 130 sale igual o más bajo. No resta lo que ya pagaste en trimestres anteriores ni las cuotas de IVA a compensar, y no incluye tu cuota mensual de autónomos.",
      leftOut: "Movimientos de actividad sin datos de IVA, no incluidos:",
      link: "Ver las estimaciones completas",
      vatLabel: "IVA",
      incomeTaxLabel: "IRPF",
      quarterLabel: (quarter) => `${quarter}.º trimestre`,
      sinceLabel: "Desde el 1 de enero",
      how: "Cómo se calcula",
      modulesReserve: "En módulos NEVIO no estima tu IRPF. Esta reserva es solo el IVA del trimestre.",
      vatCaution: "El Modelo 303 solo es correcto en régimen general de IVA.",
    },
  },
};

/** Every metric id has a Spanish text. Kept next to the dictionary so a new metric cannot be forgotten silently. */
export const untranslatedMetricIds = overviewMetrics.map((metric) => metric.id).filter((id) => !(id in spanishMetrics));
