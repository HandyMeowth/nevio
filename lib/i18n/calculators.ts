import type { UiLocale } from "@/lib/i18n/locale";

type Tool = { title: string; summary: string; intro: string; notes: readonly string[] };

export type CalculatorsText = {
  eyebrow: string;
  indexTitle: string;
  indexIntro: string;
  open: string;
  calendarFile: string;
  calendarFileHint: string;
  notesTitle: string;
  ctaTitle: string;
  ctaBody: string;
  ctaButton: string;
  home: string;
  all: string;
  tools: Record<"reta" | "m130" | "m303" | "setAside" | "renta" | "fairRate", Tool>;
  m303: {
    quarter: string;
    sales: string;
    amountHint: string;
    purchases: string;
    purchasesHint: string;
    credits: string;
    creditsHint: string;
    result: string;
    empty: string;
    invalid: string;
    unavailable: string;
  };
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
    whatIfTitle: string;
    moreIncome: string;
    moreExpense: string;
    after: string;
    delta: (amount: string) => string;
    noChange: string;
    perThousand: (amount: string) => string;
    whatIfNote: string;
  };
};

export const calculatorsText: Record<UiLocale, CalculatorsText> = {
  en: {
    eyebrow: "Free calculators",
    indexTitle: "Calculators for the self-employed in Spain",
    indexIntro: "Four estimates built on the same rules as NEVIO, each with its official source. No account, nothing is saved.",
    open: "Open",
    calendarFile: "Add the 2026 filing dates to my calendar",
    calendarFileHint: "A calendar file with the last day of each quarter for Modelo 130 and Modelo 303. It opens in Google Calendar, Outlook and Apple Calendar.",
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
      m303: {
        title: "Modelo 303 for 2026",
        summary: "The VAT return of a quarter, box by box.",
        intro: "Enter what you invoiced and spent in the quarter, without VAT. You get the result of the return and each box.",
        notes: ["Only the general regime is covered, for the quarters of 2026.", "All VAT paid is treated as deductible. That is not always the case.", "Sales to other countries, the equivalence surcharge and investment goods are not covered.", "NEVIO files nothing. Check every box on the AEAT site."],
      },
      renta: {
        title: "Income tax return 2026 for employees",
        summary: "Will Hacienda give you money back? Your Renta from your salary, free.",
        intro: "Enter the figures of your withholding certificate. You see whether you get money back or pay, and whether you have to file.",
        notes: [
          "Individual return of an employee with employment income only, common regime, 2026 rules.",
          "Regional and family credits are the amounts you enter: check that you meet each one. Pension plans, rental income and savings are not covered here: with a free account, NEVIO adds them.",
          "NEVIO files nothing. Check your draft in Renta Web before you confirm it.",
        ],
      },
      fairRate: {
        title: "Hourly rate calculator for the self-employed",
        summary: "What to charge an hour to keep what you want each month.",
        intro: "Say what you want left each month. The calculator gives the lowest hourly rate, with the 2026 self-employed contribution and income tax inside.",
        notes: ["For one person with no other income, in simplified direct estimation, with the 2026 rules. Your own return can differ: family, other income, tax credits.", "The contribution is the lowest one of your income bracket. A higher base costs more.", "Amounts are without VAT. Navarra and the Basque Country have their own income tax and are not covered.", "NEVIO gives no tax advice."],
      },
      setAside: {
        title: "How much to set aside this quarter",
        summary: "VAT and income tax to keep apart from what you invoice.",
        intro: "Enter what you invoiced and spent in the quarter. You get the VAT and the income tax to keep aside.",
        notes: ["It is a prudent reserve, not a return: earlier quarters, credits, reductions and the flat item for hard-to-document expenses of simplified direct estimation are all left out. Your Modelo 130 comes out the same or lower.", "All VAT paid is treated as deductible. That is not always the case.", "The percentages are those of 2026."],
      },
    },
    m303: {
      quarter: "Quarter of 2026",
      sales: "Invoiced in the quarter, without VAT",
      amountHint: "One amount per VAT rate, for example 3000 or 3.000,00. Leave empty what does not apply.",
      purchases: "Business expenses of the quarter, without VAT",
      purchasesHint: "Only expenses with an invoice in your name.",
      credits: "VAT to offset from earlier quarters",
      creditsHint: "Box 110. Leave empty if there is none.",
      result: "Result",
      empty: "Enter an amount to see the result.",
      invalid: "Enter each amount as zero or a positive number, such as 150,00.",
      unavailable: "This estimate is not available for that period.",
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
      whatIfTitle: "What if…",
      moreIncome: "I invoice this much more",
      moreExpense: "I buy something for this much",
      after: "You would set aside",
      delta: (amount) => `${amount} more`,
      noChange: "Move a slider to see the effect.",
      perThousand: (amount) => `Out of every 1,000 invoiced at this rate, you set aside ${amount}.`,
      whatIfNote: "The expense is taken with VAT at 21% and as fully deductible, which is not always the case.",
    },
  },
  es: {
    eyebrow: "Calculadoras gratuitas",
    indexTitle: "Calculadoras para autónomos",
    indexIntro: "Cuatro estimaciones hechas con las mismas reglas que NEVIO, cada una con su fuente oficial. Sin cuenta, y no se guarda nada.",
    open: "Abrir",
    calendarFile: "Añadir los plazos de 2026 a mi calendario",
    calendarFileHint: "Un fichero de calendario con el último día de cada trimestre para el Modelo 130 y el Modelo 303. Se abre en Google Calendar, Outlook y el Calendario de Apple.",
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
      m303: {
        title: "Modelo 303 de 2026",
        summary: "La declaración trimestral de IVA, casilla por casilla.",
        intro: "Escribe lo que has facturado y gastado en el trimestre, sin IVA. Verás el resultado de la declaración y cada casilla.",
        notes: ["Solo cubre el régimen general, para los trimestres de 2026.", "Todo el IVA pagado se trata como deducible. No siempre lo es.", "No cubre operaciones con otros países, el recargo de equivalencia ni los bienes de inversión.", "NEVIO no presenta nada. Revisa cada casilla en la Sede de la AEAT."],
      },
      renta: {
        title: "Renta 2026 para asalariados",
        summary: "¿Te sale a devolver? Tu renta a partir de tu nómina, gratis.",
        intro: "Escribe las cifras de tu certificado de retenciones. Verás si Hacienda te devuelve o te toca pagar, y si estás obligado a declarar.",
        notes: [
          "Declaración individual de un asalariado solo con rendimientos del trabajo, régimen común, reglas de 2026.",
          "Las deducciones autonómicas y familiares son los importes que escribes: comprueba que cumples cada una. El plan de pensiones, los alquileres y el ahorro no se incluyen aquí: con una cuenta gratis, NEVIO los suma.",
          "NEVIO no presenta nada. Revisa tu borrador en Renta Web antes de confirmarlo.",
        ],
      },
      fairRate: {
        title: "Calculadora de tarifa por hora para autónomos",
        summary: "Cuánto cobrar por hora para que te quede lo que quieres al mes.",
        intro: "Di cuánto quieres que te quede al mes. La calculadora te da la tarifa mínima por hora, con la cuota de autónomos y el IRPF de 2026 dentro.",
        notes: ["Para una persona sin otros ingresos, en estimación directa simplificada, con las reglas de 2026. Tu Renta real puede cambiar: familia, otros ingresos, deducciones.", "La cuota es la mínima de tu tramo de rendimientos. Una base más alta cuesta más.", "Importes sin IVA. Navarra y el País Vasco tienen su propio IRPF y no están cubiertos.", "NEVIO no da asesoramiento fiscal."],
      },
      setAside: {
        title: "Cuánto apartar este trimestre",
        summary: "El IVA y el IRPF que conviene separar de lo que facturas.",
        intro: "Escribe lo que has facturado y gastado en el trimestre. Verás el IVA y el IRPF que conviene apartar.",
        notes: ["Es una reserva prudente, no una declaración: no cuenta trimestres anteriores, compensaciones, reducciones ni el forfait de gastos de difícil justificación de la estimación directa simplificada. Tu Modelo 130 sale igual o más bajo.", "Todo el IVA pagado se trata como deducible. No siempre lo es.", "Los porcentajes son los de 2026."],
      },
    },
    m303: {
      quarter: "Trimestre de 2026",
      sales: "Facturado en el trimestre, sin IVA",
      amountHint: "Un importe por tipo de IVA, por ejemplo 3000 o 3.000,00. Deja vacío lo que no aplique.",
      purchases: "Gastos de la actividad del trimestre, sin IVA",
      purchasesHint: "Solo gastos con factura a tu nombre.",
      credits: "IVA a compensar de trimestres anteriores",
      creditsHint: "Casilla 110. Déjalo vacío si no hay.",
      result: "Resultado",
      empty: "Escribe un importe para ver el resultado.",
      invalid: "Escribe cada importe como cero o un número positivo, por ejemplo 150,00.",
      unavailable: "Esta estimación no está disponible para ese periodo.",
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
      whatIfTitle: "¿Y si…?",
      moreIncome: "Facturo esto de más",
      moreExpense: "Compro algo por este importe",
      after: "Apartarías",
      delta: (amount) => `${amount} más`,
      noChange: "Mueve un control para ver el efecto.",
      perThousand: (amount) => `De cada 1.000 facturados a este tipo, apartas ${amount}.`,
      whatIfNote: "El gasto se toma con IVA al 21 % y como deducible del todo, lo que no siempre es así.",
    },
  },
};
