import type { UiLocale } from "@/lib/i18n/locale";

export type RetirementText = {
  eyebrow: string;
  /** Shown in place of the planner when no bracket table covers today. */
  noBrackets: string;
  title: string;
  intro: string;
  banner: string;
  heroLabel: string;
  perMonth: string;
  payments: string;
  retireAt: (years: number, months: number) => string;
  percentOf: (percent: string) => string;
  contributedAt: (years: number, months: number) => string;
  noRight: string;
  capped: string;
  youTitle: string;
  age: string;
  years: string;
  base: string;
  baseHint: string;
  yourBase: string;
  bracketMin: string;
  bracketMax: string;
  systemMax: string;
  contribution: (amount: string) => string;
  todayLabel: string;
  leversTitle: string;
  leversIntro: string;
  raiseTitle: string;
  costLabel: string;
  gainLabel: string;
  raiseCost: (amount: string) => string;
  raiseGain: (amount: string) => string;
  planTitle: string;
  planIntro: string;
  planAmount: string;
  planKind: string;
  individual: string;
  ppes: string;
  community: string;
  deductible: string;
  saving: string;
  netCost: string;
  capNote: (amount: string) => string;
  noActivity: string;
  compareTitle: string;
  compareRaise: (cost: string, gain: string) => string;
  comparePlan: (cost: string, saving: string) => string;
  compareNote: string;
  guide: string;
  moveBase: string;
  beforeTitle: string;
  sources: string;
  assumptions: readonly string[];
  plansTitle: string;
  plansIntro: string;
  plansCost: string;
  plansCostHint: string;
  plansChecked: (date: string) => string;
  plansNeutral: string;
  plansOpen: string;
  inviteTitle: string;
  inviteBody: (provider: string, benefit: string) => string;
  inviteNotPension: string;
  inviteCta: (provider: string) => string;
  inviteTag: string;
};

export const retirementText: Record<UiLocale, RetirementText> = {
  en: {
    eyebrow: "Retirement",
    noBrackets: "The contribution tables for this year are not published yet, so the planner has no contribution bases to work from. NEVIO shows it again once they are.",
    title: "Your retirement",
    intro: "What your public pension could be if you keep contributing as today, and the two levers that change it: a higher contribution base and a pension plan.",
    banner: "Projections with the 2026 rules, in today's euros. Not advice. NEVIO sells no financial product.",
    heroLabel: "Estimated public pension",
    perMonth: "/month",
    payments: "14 payments a year",
    retireAt: (years, months) => (months ? `Retirement at ${years} years and ${months} months` : `Retirement at ${years}`),
    percentOf: (percent) => `${percent} of the base`,
    contributedAt: (years, months) => (months ? `${years} years and ${months} months contributed` : `${years} years contributed`),
    noRight: "Under 15 years contributed at the retirement age: no contributory pension.",
    capped: "Capped at the maximum public pension.",
    youTitle: "Your situation",
    age: "Your age",
    years: "Years already contributed",
    base: "Monthly contribution base",
    baseHint: "You choose it inside your bracket. The pension follows the base, not what you earn.",
    yourBase: "Lowest base of your bracket",
    bracketMin: "Lowest of your bracket",
    bracketMax: "Highest of your bracket",
    systemMax: "Highest base",
    contribution: (amount) => `Contribution: ${amount}/month`,
    todayLabel: "Today",
    leversTitle: "Two ways to retire with more",
    leversIntro: "A higher base raises the public pension. A pension plan builds your own savings and lowers your income tax now.",
    raiseTitle: "Raise your contribution base",
    costLabel: "Extra contribution a year",
    gainLabel: "Extra pension a month",
    raiseCost: (amount) => `Costs ${amount} more a year`,
    raiseGain: (amount) => `Adds ${amount}/month of pension`,
    planTitle: "Pay into a pension plan",
    planIntro: "Up to 1.500 € a year in any plan, plus 4.250 € in a plan for the self-employed (PPES). Never more than 30% of your net income.",
    planAmount: "Yearly contribution",
    planKind: "Plan",
    individual: "Individual plan",
    ppes: "PPES (self-employed)",
    community: "Where you live",
    deductible: "Reduces your tax base by",
    saving: "Income tax you save",
    netCost: "What it really costs you",
    capNote: (amount) => `Only ${amount} can reduce your tax this year.`,
    noActivity: "Mark your business movements to see the tax saving with your own figures.",
    compareTitle: "Same money, two results",
    compareRaise: (cost, gain) => `Raising the base costs ${cost} every year until you retire, and adds ${gain}/month to the public pension, for life. The extra contribution is also a deductible expense.`,
    comparePlan: (cost, saving) => `Putting ${cost} a year in a PPES saves ${saving} of income tax this year, and the money stays yours, invested.`,
    compareNote: "Not a recommendation: one is a lifelong public pension, the other your own savings, taxed when you take them out.",
    guide: "Read the guide on retirement for the self-employed",
    moveBase: "Move the base above today's to see what it costs and what it adds.",
    beforeTitle: "Before you rely on this",
    sources: "Rules and sources",
    plansTitle: "Pension plans for the self-employed (PPES)",
    plansIntro: "The plans that give you the extra 4.250 € of deduction. Costs are what you pay every year on the money in the plan: over decades, a few tenths make a large difference.",
    plansCost: "Yearly costs",
    plansCostHint: "Management and depositary, as published",
    plansChecked: (date) => `Figures checked on ${date}. They change: check them on the manager's page before you sign.`,
    plansNeutral: "Alphabetical list. NEVIO is paid by none of these managers and recommends none of them.",
    plansOpen: "Manager's site",
    inviteTitle: "Invest outside the plan too",
    inviteBody: (provider, benefit) => `With this ${provider} invitation, ${benefit}`,
    inviteNotPension: "Valid for investment funds only, never for a pension plan: incentives to take out a pension plan are not allowed.",
    inviteCta: (provider) => `Open ${provider} with the invitation`,
    inviteTag: "Invitation link: NEVIO gets the same benefit",
    assumptions: [
      "The 2026 rules are applied to a retirement that may be decades away. The age and the years needed for 100% keep rising until 2027 and may change again.",
      "The pension uses the 25-year formula: the last 300 bases divided by 350. Since 2026 the Seguridad Social also tries the best 302 of the last 304 months and keeps the better result.",
      "The base stays the same until retirement, in today's euros: no inflation, no revaluation, no gaps in your career.",
      "Not included: the minimum-pension top-up, the gender-gap supplement, early or delayed retirement.",
      "The tax saving uses your 2026 business figures and the scale of the community you pick. It assumes you file alone and have no other income.",
      "Contributions above the limit can be deducted in the next five years. NEVIO does not track that.",
    ],
  },
  es: {
    eyebrow: "Jubilación",
    noBrackets: "Las tablas de cotización de este año aún no se han publicado, así que el planificador no tiene bases de cotización con las que trabajar. NEVIO lo vuelve a mostrar cuando se publiquen.",
    title: "Tu jubilación",
    intro: "Cuánto podría ser tu pensión pública si sigues cotizando como hoy, y las dos palancas que la cambian: una base de cotización más alta y un plan de pensiones.",
    banner: "Proyecciones con las reglas de 2026, en euros de hoy. No es asesoramiento. NEVIO no vende ningún producto financiero.",
    heroLabel: "Pensión pública estimada",
    perMonth: "/mes",
    payments: "14 pagas al año",
    retireAt: (years, months) => (months ? `Jubilación a los ${years} años y ${months} meses` : `Jubilación a los ${years} años`),
    percentOf: (percent) => `${percent} de la base`,
    contributedAt: (years, months) => (months ? `${years} años y ${months} meses cotizados` : `${years} años cotizados`),
    noRight: "Menos de 15 años cotizados a la edad de jubilación: sin pensión contributiva.",
    capped: "Limitada a la pensión máxima.",
    youTitle: "Tu situación",
    age: "Tu edad",
    years: "Años ya cotizados",
    base: "Base de cotización mensual",
    baseHint: "La eliges dentro de tu tramo. La pensión sigue a la base, no a lo que ganas.",
    yourBase: "Base mínima de tu tramo",
    bracketMin: "Mínima de tu tramo",
    bracketMax: "Máxima de tu tramo",
    systemMax: "Base máxima",
    contribution: (amount) => `Cuota: ${amount}/mes`,
    todayLabel: "Hoy",
    leversTitle: "Dos formas de jubilarte con más",
    leversIntro: "Una base más alta sube la pensión pública. Un plan de pensiones crea tu propio ahorro y baja tu IRPF hoy.",
    raiseTitle: "Subir tu base de cotización",
    costLabel: "Cuota extra al año",
    gainLabel: "Pensión extra al mes",
    raiseCost: (amount) => `Cuesta ${amount} más al año`,
    raiseGain: (amount) => `Suma ${amount}/mes de pensión`,
    planTitle: "Aportar a un plan de pensiones",
    planIntro: "Hasta 1.500 € al año en cualquier plan, más 4.250 € en un plan para autónomos (PPES). Nunca más del 30 % de tu rendimiento neto.",
    planAmount: "Aportación al año",
    planKind: "Plan",
    individual: "Plan individual",
    ppes: "PPES (autónomos)",
    community: "Dónde vives",
    deductible: "Reduce tu base en",
    saving: "IRPF que te ahorras",
    netCost: "Lo que te cuesta de verdad",
    capNote: (amount) => `Solo ${amount} reducen tu IRPF este año.`,
    noActivity: "Marca tus movimientos de actividad para ver el ahorro con tus propias cifras.",
    compareTitle: "El mismo dinero, dos resultados",
    compareRaise: (cost, gain) => `Subir la base cuesta ${cost} cada año hasta la jubilación, y suma ${gain}/mes a la pensión pública, de por vida. La cuota extra también es un gasto deducible.`,
    comparePlan: (cost, saving) => `Aportar ${cost} al año a un PPES te ahorra ${saving} de IRPF este año, y el dinero sigue siendo tuyo, invertido.`,
    compareNote: "No es una recomendación: una es una pensión pública vitalicia, la otra tu propio ahorro, que tributa cuando lo rescatas.",
    guide: "Leer la guía sobre la jubilación del autónomo",
    moveBase: "Sube la base por encima de la de hoy para ver lo que cuesta y lo que suma.",
    beforeTitle: "Antes de fiarte",
    sources: "Reglas y fuentes",
    plansTitle: "Planes de pensiones para autónomos (PPES)",
    plansIntro: "Los planes que te dan los 4.250 € extra de reducción. Los costes son lo que pagas cada año sobre el dinero del plan: en décadas, unas décimas cambian mucho el resultado.",
    plansCost: "Costes al año",
    plansCostHint: "Gestión y depósito, según lo publicado",
    plansChecked: (date) => `Cifras consultadas el ${date}. Cambian: compruébalas en la web de la gestora antes de contratar.`,
    plansNeutral: "Lista por orden alfabético. Ninguna de estas gestoras le paga a NEVIO y NEVIO no recomienda ninguna.",
    plansOpen: "Web de la gestora",
    inviteTitle: "Invierte también fuera del plan",
    inviteBody: (provider, benefit) => `Con esta invitación de ${provider}, ${benefit}`,
    inviteNotPension: "Solo para fondos de inversión, nunca para un plan de pensiones: no se permiten incentivos para contratar un plan de pensiones.",
    inviteCta: (provider) => `Abrir ${provider} con la invitación`,
    inviteTag: "Enlace de invitación: NEVIO recibe la misma ventaja",
    assumptions: [
      "Se aplican las reglas de 2026 a una jubilación que puede estar a décadas. La edad y los años para el 100 % siguen subiendo hasta 2027 y pueden volver a cambiar.",
      "La pensión usa la fórmula de 25 años: las últimas 300 bases divididas entre 350. Desde 2026 la Seguridad Social prueba también las 302 mejores de los últimos 304 meses y se queda con la más favorable.",
      "La base se mantiene igual hasta la jubilación, en euros de hoy: sin inflación, sin revalorización, sin lagunas.",
      "No incluye: el complemento a mínimos, el complemento de brecha de género, la jubilación anticipada o demorada.",
      "El ahorro de IRPF usa tus cifras de actividad de 2026 y la escala de la comunidad que eliges. Supone declaración individual y ningún otro ingreso.",
      "Lo que aportes por encima del límite se puede reducir en los cinco años siguientes. NEVIO no lo sigue.",
    ],
  },
};
