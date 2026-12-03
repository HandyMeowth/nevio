import type { UiLocale } from "@/lib/i18n/locale";

export type LandingText = {
  tabTitle: string;
  createAccount: string;
  createAnAccount: string;
  signIn: string;
  eyebrow: string;
  product: string;
  mascotAlt: string;
  tiles: readonly [string, string, string, string];
  title: string;
  lede: string;
  todayTitle: string;
  today: readonly string[];
  laterTitle: string;
  later: readonly string[];
  questionsTitle: string;
  questionsNote: string;
  questions: readonly { title: string; text: string }[];
  footerProduct: string;
  calculators: string;
  rules: string;
  prices: string;
  footerEstimates: string;
};

export const landingText: Record<UiLocale, LandingText> = {
  en: {
    tabTitle: "NEVIO — Your financial life, under control",
    createAccount: "Create account",
    createAnAccount: "Create an account",
    signIn: "Sign in",
    eyebrow: "Spain first. Test version.",
    product: "A Stackedge product",
    mascotAlt: "The NEVIO beaver, arms crossed, in a violet hoodie",
    tiles: ["Track your activity", "Taxes and contributions", "Invoices and receipts", "Clear explanations"],
    title: "Your financial life, under control.",
    lede: "NEVIO is a financial, tax and administrative copilot for self-employed people in Spain. Import your bank movements, see what to set aside, and prepare your quarterly returns. Every tax figure is an estimate from versioned rules. NEVIO files nothing.",
    todayTitle: "Available today",
    today: [
      "Bank CSV import, categories, and business or personal marking",
      "Income and expenses month by month",
      "Estimates for Modelo 303, Modelo 130 and the RETA contribution, for 2026",
      "An amount to set aside for the next returns",
      "Modelo 303 and Modelo 130 files to import on the AEAT site, which you check and file yourself",
      "Filing dates for Modelo 130 and Modelo 303",
      "Invoices and receipts attached to your movements",
      "NEVIO AI, which explains your figures and calculates none",
    ],
    laterTitle: "Not available",
    later: [
      "Filing with the AEAT or the Seguridad Social",
      "A direct connection to your bank",
      "Automatic reading of invoices",
      "The annual income tax return, and years other than 2026",
    ],
    questionsTitle: "Five questions NEVIO is built to answer",
    questionsNote: "Some answers are still partial in this test version.",
    questions: [
      { title: "What is my real financial situation?", text: "A single view of personal and professional cash flow, with the period labeled." },
      { title: "How much have I earned and spent?", text: "Imported activity, after transfers and duplicates are kept out of the totals." },
      { title: "What should I anticipate?", text: "Tax and social-security estimates from versioned rules, shown as estimates." },
      { title: "What needs attention, and by when?", text: "Filing dates, and the receipts attached to the payments they prove." },
      { title: "What is the next sensible step?", text: "An assistant that explains the figures already calculated and says when data is missing." },
    ],
    calculators: "Free calculators, no account needed",
    rules: "The rules behind every figure",
    prices: "Prices",
    footerProduct: "A Stackedge product. NEVIO does not provide legal, tax, or investment advice.",
    footerEstimates: "Figures are estimates. Check with your asesor before you file.",
  },
  es: {
    tabTitle: "NEVIO — Tu vida financiera, bajo control",
    createAccount: "Crear cuenta",
    createAnAccount: "Crear una cuenta",
    signIn: "Iniciar sesión",
    eyebrow: "España primero. Versión de prueba.",
    product: "Un producto de Stackedge",
    mascotAlt: "El castor de NEVIO, con los brazos cruzados y una sudadera violeta",
    tiles: ["Sigue tu actividad", "Impuestos y cuotas", "Facturas y tickets", "Explicaciones claras"],
    title: "Tu vida financiera, bajo control.",
    lede: "NEVIO es un copiloto financiero, fiscal y administrativo para autónomos en España. Importa tus movimientos bancarios, mira cuánto reservar y prepara tus declaraciones trimestrales. Cada cifra fiscal es una estimación a partir de reglas versionadas. NEVIO no presenta nada.",
    todayTitle: "Disponible hoy",
    today: [
      "Importación de CSV del banco, categorías y marca de actividad o personal",
      "Ingresos y gastos mes a mes",
      "Estimaciones del Modelo 303, del Modelo 130 y de la cuota de autónomos (RETA), para 2026",
      "Un importe a reservar para las próximas declaraciones",
      "Ficheros del Modelo 303 y del Modelo 130 para importar en la Sede de la AEAT, que compruebas y presentas tú",
      "Fechas de presentación del Modelo 130 y del Modelo 303",
      "Facturas y tickets asociados a tus movimientos",
      "NEVIO AI, que explica tus cifras y no calcula ninguna",
    ],
    laterTitle: "No disponible",
    later: [
      "Presentación ante la AEAT o la Seguridad Social",
      "Conexión directa con tu banco",
      "Lectura automática de facturas",
      "La declaración de la Renta y los años distintos de 2026",
    ],
    questionsTitle: "Cinco preguntas que NEVIO quiere responder",
    questionsNote: "Algunas respuestas aún son parciales en esta versión de prueba.",
    questions: [
      { title: "¿Cuál es mi situación financiera real?", text: "Una sola vista de la caja personal y profesional, con el periodo indicado." },
      { title: "¿Cuánto he ingresado y gastado?", text: "La actividad importada, sin contar traspasos ni duplicados en los totales." },
      { title: "¿Qué debo prever?", text: "Estimaciones de impuestos y Seguridad Social a partir de reglas versionadas, mostradas como estimaciones." },
      { title: "¿Qué requiere atención y para cuándo?", text: "Las fechas de presentación y los justificantes asociados a los pagos que acreditan." },
      { title: "¿Cuál es el siguiente paso sensato?", text: "Un asistente que explica las cifras ya calculadas y avisa cuando faltan datos." },
    ],
    calculators: "Calculadoras gratuitas, sin cuenta",
    rules: "Las reglas detrás de cada cifra",
    prices: "Precios",
    footerProduct: "Un producto de Stackedge. NEVIO no ofrece asesoramiento legal, fiscal ni de inversión.",
    footerEstimates: "Las cifras son estimaciones. Consulta a tu asesor antes de presentar.",
  },
};
