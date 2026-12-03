import type { UiLocale } from "@/lib/i18n/locale";

type Tool = { title: string; summary: string; intro: string; notes: readonly string[] };

export type CalculatorsText = {
  eyebrow: string;
  indexTitle: string;
  indexIntro: string;
  open: string;
  notesTitle: string;
  ctaTitle: string;
  ctaBody: string;
  ctaButton: string;
  home: string;
  all: string;
  tools: Record<"reta" | "m130" | "setAside", Tool>;
  setAside: {
    income: string;
    incomeHint: string;
    vat: string;
    withholding: string;
    expenses: string;
    expensesHint: string;
    vatPaid: string;
    vatPaidHint: string;
    pending: string;
    result: string;
    total: string;
    vatLine: (charged: string, paid: string) => string;
    taxLine: (percent: number, net: string, withheld: string) => string;
    vatLabel: string;
    taxLabel: string;
  };
};

export const calculatorsText: Record<UiLocale, CalculatorsText> = {
  en: {
    eyebrow: "Free calculators",
    indexTitle: "Calculators for the self-employed in Spain",
    indexIntro: "Three estimates built on the same rules as NEVIO, each with its official source. No account, nothing is saved.",
    open: "Open",
    notesTitle: "Before you rely on this figure",
    ctaTitle: "Keep this, and get a reminder before the deadline",
    ctaBody: "With a free account NEVIO works from your own bank movements, prepares the file for the AEAT site and writes to you before each deadline.",
    ctaButton: "Create a free account",
    home: "NEVIO home",
    all: "All calculators",
    tools: {
      reta: {
        title: "Self-employed contribution 2026 (cuota de autónomos)",
        summary: "Your monthly contribution range from your net income.",
        intro: "Enter your expected net income for 2026. You get your bracket and the minimum and maximum monthly contribution.",
        notes: ["It is an estimate from the 2026 tables. Seguridad Social settles the real amount at the end of the year.", "Reductions such as the reduced rate for new self-employed workers are not applied.", "NEVIO registers nothing and pays nothing."],
      },
      m130: {
        title: "Modelo 130, fourth quarter of 2026",
        summary: "The income tax instalment for the quarter, box by box.",
        intro: "Enter your income and expenses since 1 January 2026. You get the result of the return and each box.",
        notes: ["Only the fourth quarter of 2026 is covered, in direct estimation.", "NEVIO does not decide which expenses are deductible: you enter the figure.", "NEVIO files nothing. Check every box on the AEAT site."],
      },
      setAside: {
        title: "How much to set aside this quarter",
        summary: "VAT and income tax to keep apart from what you invoice.",
        intro: "Enter what you invoiced and spent in the quarter. You get the VAT and the income tax to keep aside.",
        notes: ["It is a rough guide, not a return: earlier quarters, credits and reductions are left out.", "All VAT paid is treated as deductible. That is not always the case.", "The percentages are those of 2026."],
      },
    },
    setAside: {
      income: "Invoiced in the quarter, without VAT",
      incomeHint: "For example 3000 or 3.000,00.",
      vat: "VAT on your invoices",
      withholding: "Income tax your clients withhold",
      expenses: "Business expenses, without VAT",
      expensesHint: "Leave empty if there are none.",
      vatPaid: "VAT paid on those expenses",
      vatPaidHint: "Leave empty if there is none.",
      pending: "Enter what you invoiced to see the result.",
      result: "To set aside",
      total: "Total to set aside",
      vatLine: (charged, paid) => `VAT charged ${charged}, minus VAT paid ${paid}.`,
      taxLine: (percent, net, withheld) => `${percent} % of ${net} (income minus expenses), minus ${withheld} already withheld by your clients.`,
      vatLabel: "VAT",
      taxLabel: "Income tax",
    },
  },
  es: {
    eyebrow: "Calculadoras gratuitas",
    indexTitle: "Calculadoras para autónomos",
    indexIntro: "Tres estimaciones hechas con las mismas reglas que NEVIO, cada una con su fuente oficial. Sin cuenta, y no se guarda nada.",
    open: "Abrir",
    notesTitle: "Antes de fiarte de esta cifra",
    ctaTitle: "Guarda esto y recibe un aviso antes del plazo",
    ctaBody: "Con una cuenta gratuita, NEVIO trabaja con tus propios movimientos bancarios, prepara el fichero para la Sede de la AEAT y te escribe antes de cada plazo.",
    ctaButton: "Crear una cuenta gratuita",
    home: "Inicio de NEVIO",
    all: "Todas las calculadoras",
    tools: {
      reta: {
        title: "Cuota de autónomos 2026",
        summary: "Tu horquilla de cuota mensual según tu rendimiento neto.",
        intro: "Escribe tu rendimiento neto previsto para 2026. Verás tu tramo y la cuota mensual mínima y máxima.",
        notes: ["Es una estimación con las tablas de 2026. La Seguridad Social regulariza el importe real al final del año.", "No se aplican reducciones como la cuota reducida para nuevos autónomos.", "NEVIO no da de alta ni paga nada."],
      },
      m130: {
        title: "Modelo 130 del cuarto trimestre de 2026",
        summary: "El pago fraccionado de IRPF del trimestre, casilla por casilla.",
        intro: "Escribe tus ingresos y gastos desde el 1 de enero de 2026. Verás el resultado de la declaración y cada casilla.",
        notes: ["Solo cubre el cuarto trimestre de 2026, en estimación directa.", "NEVIO no decide qué gastos son deducibles: la cifra la pones tú.", "NEVIO no presenta nada. Revisa cada casilla en la Sede de la AEAT."],
      },
      setAside: {
        title: "Cuánto apartar este trimestre",
        summary: "El IVA y el IRPF que conviene separar de lo que facturas.",
        intro: "Escribe lo que has facturado y gastado en el trimestre. Verás el IVA y el IRPF que conviene apartar.",
        notes: ["Es una orientación, no una declaración: no cuenta trimestres anteriores, compensaciones ni reducciones.", "Todo el IVA pagado se trata como deducible. No siempre lo es.", "Los porcentajes son los de 2026."],
      },
    },
    setAside: {
      income: "Facturado en el trimestre, sin IVA",
      incomeHint: "Por ejemplo 3000 o 3.000,00.",
      vat: "IVA de tus facturas",
      withholding: "Retención de IRPF que te aplican tus clientes",
      expenses: "Gastos de la actividad, sin IVA",
      expensesHint: "Déjalo vacío si no hay.",
      vatPaid: "IVA pagado en esos gastos",
      vatPaidHint: "Déjalo vacío si no hay.",
      pending: "Escribe lo que has facturado para ver el resultado.",
      result: "Para apartar",
      total: "Total que conviene apartar",
      vatLine: (charged, paid) => `IVA repercutido ${charged}, menos IVA pagado ${paid}.`,
      taxLine: (percent, net, withheld) => `El ${percent} % de ${net} (ingresos menos gastos), menos ${withheld} que ya te han retenido tus clientes.`,
      vatLabel: "IVA",
      taxLabel: "IRPF",
    },
  },
};
