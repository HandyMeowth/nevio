import type { UiLocale } from "@/lib/i18n/locale";

export type LandingText = {
  tabTitle: string;
  createAccount: string;
  createAnAccount: string;
  signIn: string;
  demoTab: string;
  seeDemo: string;
  tryNow: string;
  priceLine: string;
  product: string;
  mascotAlt: string;
  tiles: readonly [string, string, string, string];
  title: string;
  lede: string;
  demoEyebrow: string;
  demoTitle: string;
  demoIntro: string;
  demoMore: string;
  demoOthers: readonly { label: string; href: string }[];
  stepsTitle: string;
  steps: readonly { title: string; text: string }[];
  todayTitle: string;
  today: readonly { title: string; text: string }[];
  /** The plain limits, in one short line under the tiles. */
  limits: readonly string[];
  rulesTitle: string;
  rulesBody: string;
  rulesLink: string;
  pricesTitle: string;
  pricesBody: string;
  pricesLink: string;
  footerProduct: string;
  calculators: string;
  /** What NEVIO watches for you: the rights and limits it points out, each with its guide. */
  rightsTitle: string;
  rightsIntro: string;
  rights: readonly { title: string; text: string; href: string; link: string }[];
  countriesTitle: string;
  countriesBody: string;
  /** One line per country. `live` is the one NEVIO covers today. */
  countries: readonly { name: string; state: string; live?: boolean }[];
  countriesNote: string;
  countriesAsk: string;
  countriesAskLink: string;
  guides: string;
  rules: string;
  prices: string;
  footerEstimates: string;
};

export const landingText: Record<UiLocale, LandingText> = {
  en: {
    tabTitle: "NEVIO: self-employed taxes in Spain, without paying more than you owe",
    createAccount: "Create account",
    createAnAccount: "Create a free account",
    signIn: "Sign in",
    demoTab: "Demo",
    seeDemo: "See the dashboard demo",
    tryNow: "Try it without an account",
    priceLine: "Free to start. NEVIO plan from 9.90 EUR a month, no commitment.",
    product: "For the self-employed in Spain",
    mascotAlt: "The NEVIO beaver, arms crossed, in a violet hoodie",
    tiles: ["VAT and income tax", "Self-employed contribution", "Invoices and receipts", "Deadlines and reminders"],
    title: "Invoices, VAT, income tax and your self-employed contribution. All in one place, ready to file.",
    lede: "NEVIO reads your bank movements and receipts, issues your invoices, works out your Modelo 303 and 130, tells you how much to set aside and warns you before every deadline. Every figure carries its official rule.",
    demoEyebrow: "Live demo",
    demoTitle: "How much should you set aside this quarter?",
    demoIntro: "Type what you invoiced. The answer is calculated here, with the same rules as the app. Nothing is sent or saved.",
    demoMore: "More free calculators:",
    demoOthers: [
      { label: "Self-employed contribution 2026", href: "/calculadoras/cuota-autonomos" },
      { label: "Modelo 130, fourth quarter", href: "/calculadoras/modelo-130" },
      { label: "Modelo 303", href: "/calculadoras/modelo-303" },
    ],
    rightsTitle: "What NEVIO watches for you",
    rightsIntro: "Rules that are easy to miss. NEVIO points them out, with the official source, and leaves the decision to you.",
    rights: [
      {
        title: "Working a job as well?",
        text: "When you contribute twice over a year, the Seguridad Social may owe you part of it back.",
        href: "/guias/pluriactividad-autonomo-y-asalariado",
        link: "How the refund works",
      },
      {
        title: "Just registered?",
        text: "A reduced contribution applies in your first months, and for longer when your income stays low.",
        href: "/guias/cuota-reducida-nuevos-autonomos",
        link: "How long it lasts",
      },
      {
        title: "Deducting VAT",
        text: "Not every euro of VAT you pay can be deducted. NEVIO shows you where it may be too much, before you file.",
        href: "/guias/iva-deducible-autonomos-limites",
        link: "The three limits",
      },
      {
        title: "Every rule, in the open",
        text: "Each figure comes from a public rule with its official source and the day it was last checked.",
        href: "/reglas",
        link: "See the rules",
      },
    ],
    countriesTitle: "Today, Spain",
    countriesBody: "NEVIO covers the 2026 tax year in Spain. These are the countries being studied, in no fixed order.",
    countries: [
      { name: "Spain", state: "Available", live: true },
      { name: "Portugal", state: "Being studied" },
      { name: "France", state: "Being studied" },
      { name: "Italy", state: "Being studied" },
    ],
    countriesNote: "No date yet, and nothing is promised: a country opens once its rules are written, sourced and checked, as Spain's are.",
    countriesAsk: "Your country is not here?",
    countriesAskLink: "Tell us which one",
    stepsTitle: "How it works",
    steps: [
      { title: "Import your movements", text: "Download a CSV file from your bank and import it. NEVIO never asks for your bank password." },
      { title: "Mark your activity", text: "Say which movements belong to your activity and which VAT they carry. NEVIO remembers your rules for next time." },
      { title: "File with the figures ready", text: "See your estimates and the amount to set aside, download the file for the AEAT site, and file it yourself." },
    ],
    todayTitle: "What you get",
    today: [
      { title: "VAT and income tax", text: "Estimates for Modelo 303, Modelo 130 and your contribution, for 2026." },
      { title: "How much to set aside", text: "The amount to keep apart for your next returns." },
      { title: "Files for the AEAT", text: "In the official format, ready to import on the Sede." },
      { title: "Invoices", text: "Numbered, with PDF, rectifying invoices and sending by email." },
      { title: "Receipts", text: "Attached to your movements, read automatically if you want." },
      { title: "Dates and reminders", text: "Filing dates, and an email before each deadline." },
      { title: "VAT limits", text: "What limits your deduction, with the official source." },
      { title: "NEVIO AI", text: "It explains your figures and calculates none." },
    ],
    limits: [
      "NEVIO does not file for you",
      "it does not connect to your bank",
      "it gives no tax advice",
      "it covers the 2026 tax year",
    ],
    rulesTitle: "Every figure has a source",
    rulesBody: "Each rule NEVIO uses is public: its official source, the period it covers and the day it was last checked. No black box.",
    rulesLink: "See the rules",
    pricesTitle: "Free to start",
    pricesBody: "Imports, estimates, invoices and reminders are free. The NEVIO plan adds the AEAT files, document reading, invoice emails and NEVIO AI for 9.90 EUR a month before VAT, with no commitment.",
    pricesLink: "See the prices",
    calculators: "Free calculators, no account needed",
    guides: "Guides (in Spanish)",
    rules: "The rules behind every figure",
    prices: "Prices",
    footerProduct: "A Stackedge product. NEVIO does not provide legal, tax, or investment advice.",
    footerEstimates: "Figures are estimates. Check with your asesor before you file.",
  },
  es: {
    tabTitle: "NEVIO: tus impuestos de autónomo, sin pagar de más",
    createAccount: "Crear cuenta",
    createAnAccount: "Crear una cuenta gratis",
    signIn: "Iniciar sesión",
    demoTab: "Demo",
    seeDemo: "Ver la demo del panel",
    tryNow: "Probar sin cuenta",
    priceLine: "Gratis para empezar. Plan NEVIO desde 9,90 EUR al mes, sin permanencia.",
    product: "Para autónomos en España",
    mascotAlt: "El castor de NEVIO, con los brazos cruzados y una sudadera violeta",
    tiles: ["IVA e IRPF", "Cuota de autónomos", "Facturas y tickets", "Plazos y avisos"],
    title: "Facturas, IVA, IRPF y cuota de autónomo. Todo en un sitio, listo para presentar.",
    lede: "NEVIO lee tus movimientos y tus tickets, emite tus facturas, calcula tus modelos 303 y 130, te dice cuánto apartar y te avisa antes de cada plazo. Cada cifra lleva su regla oficial.",
    demoEyebrow: "Demo en vivo",
    demoTitle: "¿Cuánto deberías apartar este trimestre?",
    demoIntro: "Escribe lo que has facturado. La respuesta se calcula aquí mismo, con las mismas reglas que la aplicación. No se envía ni se guarda nada.",
    demoMore: "Más calculadoras gratuitas:",
    demoOthers: [
      { label: "Cuota de autónomos 2026", href: "/calculadoras/cuota-autonomos" },
      { label: "Modelo 130 del cuarto trimestre", href: "/calculadoras/modelo-130" },
      { label: "Modelo 303", href: "/calculadoras/modelo-303" },
    ],
    rightsTitle: "Lo que NEVIO vigila por ti",
    rightsIntro: "Reglas que es fácil pasar por alto. NEVIO te las señala, con su fuente oficial, y la decisión la tomas tú.",
    rights: [
      {
        title: "¿Trabajas también por cuenta ajena?",
        text: "Si cotizas dos veces durante el año, la Seguridad Social puede deberte una parte.",
        href: "/guias/pluriactividad-autonomo-y-asalariado",
        link: "Cómo funciona el reintegro",
      },
      {
        title: "¿Acabas de darte de alta?",
        text: "Hay una cuota reducida en tus primeros meses, y más tiempo si tus rendimientos siguen bajos.",
        href: "/guias/cuota-reducida-nuevos-autonomos",
        link: "Cuánto dura",
      },
      {
        title: "Deducir el IVA",
        text: "No todo el IVA que pagas se puede deducir. NEVIO te enseña dónde puede ser demasiado, antes de presentar.",
        href: "/guias/iva-deducible-autonomos-limites",
        link: "Los tres límites",
      },
      {
        title: "Todas las reglas, a la vista",
        text: "Cada cifra sale de una regla pública con su fuente oficial y el día en que se revisó.",
        href: "/reglas",
        link: "Ver las reglas",
      },
    ],
    countriesTitle: "Hoy, España",
    countriesBody: "NEVIO cubre el ejercicio 2026 en España. Estos son los países en estudio, sin un orden fijo.",
    countries: [
      { name: "España", state: "Disponible", live: true },
      { name: "Portugal", state: "En estudio" },
      { name: "Francia", state: "En estudio" },
      { name: "Italia", state: "En estudio" },
    ],
    countriesNote: "Sin fecha todavía, y no se promete nada: un país se abre cuando sus reglas están escritas, con su fuente y revisadas, como las de España.",
    countriesAsk: "¿Tu país no está?",
    countriesAskLink: "Dinos cuál",
    stepsTitle: "Cómo funciona",
    steps: [
      { title: "Importa tus movimientos", text: "Descarga un fichero CSV de tu banco e impórtalo. NEVIO nunca te pide la contraseña del banco." },
      { title: "Marca tu actividad", text: "Indica qué movimientos son de tu actividad y qué IVA llevan. NEVIO recuerda tus reglas para la próxima vez." },
      { title: "Presenta con las cifras listas", text: "Consulta tus estimaciones y cuánto apartar, descarga el fichero para la Sede de la AEAT y preséntalo tú." },
    ],
    todayTitle: "Lo que tienes",
    today: [
      { title: "IVA e IRPF", text: "Estimaciones del Modelo 303, del Modelo 130 y de tu cuota, para 2026." },
      { title: "Cuánto apartar", text: "El importe que conviene reservar para tus próximas declaraciones." },
      { title: "Ficheros para la AEAT", text: "En el formato oficial, listos para importar en la Sede." },
      { title: "Facturas", text: "Numeradas, con PDF, rectificativas y envío por email." },
      { title: "Justificantes", text: "Asociados a tus movimientos, con lectura automática si quieres." },
      { title: "Plazos y avisos", text: "Fechas de presentación y un email antes de cada plazo." },
      { title: "Límites del IVA", text: "Lo que limita tu deducción, con la fuente oficial." },
      { title: "NEVIO AI", text: "Explica tus cifras y no calcula ninguna." },
    ],
    limits: [
      "NEVIO no presenta por ti",
      "no se conecta a tu banco",
      "no da asesoramiento fiscal",
      "cubre el ejercicio 2026",
    ],
    rulesTitle: "Cada cifra tiene su fuente",
    rulesBody: "Cada regla que usa NEVIO es pública: su fuente oficial, el periodo que cubre y el día en que se revisó. Sin caja negra.",
    rulesLink: "Ver las reglas",
    pricesTitle: "Gratis para empezar",
    pricesBody: "La importación, las estimaciones, las facturas y los recordatorios son gratis. El plan NEVIO añade los ficheros para la AEAT, la lectura de documentos, el envío de facturas y NEVIO AI por 9,90 EUR al mes sin IVA, sin permanencia.",
    pricesLink: "Ver los precios",
    calculators: "Calculadoras gratuitas, sin cuenta",
    guides: "Guías con fuentes oficiales",
    rules: "Las reglas detrás de cada cifra",
    prices: "Precios",
    footerProduct: "Un producto de Stackedge. NEVIO no ofrece asesoramiento legal, fiscal ni de inversión.",
    footerEstimates: "Las cifras son estimaciones. Consulta a tu asesor antes de presentar.",
  },
};
