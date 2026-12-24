export type ComparisonRow = { label: string; nevio: string; other: string };

export type Comparison = {
  slug: string;
  name: string;
  /** One line on what the competitor is, in each language. */
  intro: { es: string; en: string };
  /** The search result description, under 155 characters. */
  metaDescription: string;
  rows: { es: (nevioPrice: string) => ComparisonRow[]; en: (nevioPrice: string) => ComparisonRow[] };
  sources: readonly { label: string; url: string }[];
  checkedOn: { es: string; en: string };
};

const fairNote = {
  es: (name: string) => `Datos de ${name} tomados de sus páginas públicas. Sus precios y condiciones pueden cambiar: compruébalos en su web antes de decidir. ${name} es una marca de su titular, sin relación con NEVIO.`,
  en: (name: string) => `${name} details taken from its public pages. Its prices and terms may change: check its site before deciding. ${name} is a trademark of its owner, unrelated to NEVIO.`,
};

export function fairUseNote(name: string, locale: "es" | "en"): string {
  return fairNote[locale](name);
}

const checked = { es: "7 de diciembre de 2026", en: "7 December 2026" };
/** Quipu was read again on its own site on this day; the others keep the earlier check. */
const checkedTaxdownQuipu = { es: "10 de diciembre de 2026", en: "10 December 2026" };
/** TaxDown and renn were read on their own sites on this day. */
const checkedTaxdownRenn = { es: "22 de diciembre de 2026", en: "22 December 2026" };

const nevioCommon = {
  es: {
    files: "Tú, con el fichero oficial que prepara NEVIO; o Ayuda T Pymes, gestoría colaboradora, con un 20 % de descuento",
    rules: "Sí, casilla por casilla y con el historial de cada regla",
    bank: "Conexión con tu banco (PSD2) o fichero CSV",
    savings: "Pantallas propias: ahorros, jubilación, deducciones de tu comunidad",
  },
  en: {
    files: "You, with the official file NEVIO prepares; or Ayuda T Pymes, our partner gestoría, at 20% off",
    rules: "Yes, box by box, with each rule's history",
    bank: "Connection to your bank (PSD2) or a CSV file",
    savings: "Screens of their own: savings, retirement, regional credits",
  },
};

export const comparisons: readonly Comparison[] = [
  {
    slug: "taxdown",
    name: "TaxDown",
    intro: {
      es: "TaxDown es una gestoría online: un asesor prepara y presenta por ti. NEVIO es una herramienta: calcula, explica cada cifra y te deja el fichero listo para presentar tú.",
      en: "TaxDown is an online tax firm: an adviser prepares and files for you. NEVIO is a tool: it calculates, explains every figure and leaves the file ready for you to file.",
    },
    metaDescription: "NEVIO o TaxDown: una herramienta que calcula y explica tus impuestos, o una gestoría online que presenta por ti. Precio, permanencia y qué incluye.",
    rows: {
      es: (price) => [
        { label: "Precio", nevio: `Gratis para empezar; plan NEVIO ${price} al mes sin IVA, sin permanencia`, other: "Standard 29,90 € al mes más IVA (36,18 € con IVA); Premium 59,90 € más IVA (72,48 € con IVA); permanencia mínima de 3 meses" },
        { label: "Quién presenta los modelos", nevio: nevioCommon.es.files, other: "Un asesor de TaxDown, como Colaborador Social de la AEAT" },
        { label: "Asesor humano", nevio: "NEVIO explica, no asesora; Ayuda T Pymes, gestoría colaboradora, sí, con un 20 % de descuento", other: "Sí, asesoría fiscal y contable" },
        { label: "Dónde no está disponible", nevio: "País Vasco y Navarra; los módulos se detectan y se derivan al gestor colaborador", other: "País Vasco, Navarra, Canarias, Ceuta y Melilla, ni para quien tributa por módulos, según su web" },
        { label: "Cada cifra con su regla oficial", nevio: nevioCommon.es.rules, other: "No lo indican en su web" },
        { label: "Ahorros, jubilación y deducciones", nevio: nevioCommon.es.savings, other: "Las revisa tu asesor" },
        { label: "Para quién encaja mejor", nevio: "Si quieres entender y controlar tus cifras, y presentar tú", other: "Si quieres delegarlo todo en una persona" },
      ],
      en: (price) => [
        { label: "Price", nevio: `Free to start; NEVIO plan ${price} a month before VAT, no minimum term`, other: "Standard 29.90 EUR a month plus VAT (36.18 EUR with VAT); Premium 59.90 EUR plus VAT (72.48 EUR with VAT); 3-month minimum term" },
        { label: "Who files the returns", nevio: nevioCommon.en.files, other: "A TaxDown adviser, as an AEAT Colaborador Social" },
        { label: "Human adviser", nevio: "NEVIO explains, it does not advise; Ayuda T Pymes, our partner gestoría, does, at 20% off", other: "Yes, tax and accounting advice" },
        { label: "Where it is not available", nevio: "The Basque Country and Navarre; módulos are detected and referred to the partner gestor", other: "The Basque Country, Navarre, the Canary Islands, Ceuta and Melilla, and anyone taxed under módulos, according to its site" },
        { label: "Every figure with its official rule", nevio: nevioCommon.en.rules, other: "Not stated on their site" },
        { label: "Savings, retirement and credits", nevio: nevioCommon.en.savings, other: "Reviewed by your adviser" },
        { label: "Best fit", nevio: "If you want to understand and control your figures, and file yourself", other: "If you want to hand everything to a person" },
      ],
    },
    sources: [
      { label: "TaxDown, gestoría online para autónomos (precios de los planes)", url: "https://taxdown.es/asesoria-gestoria/mejor-gestoria-online-autonomos" },
      { label: "Qué es TaxDown (dónde no están disponibles los planes de autónomos)", url: "https://taxdown.es/sobre-taxdown" },
    ],
    checkedOn: checkedTaxdownRenn,
  },
  {
    slug: "renn",
    name: "renn",
    intro: {
      es: "renn es una gestoría online con plataforma de facturas y gastos: en sus planes Autopilot, un gestor presenta tus impuestos. NEVIO es una herramienta: calcula, explica cada cifra y te deja el fichero listo para presentar tú.",
      en: "renn is an online tax firm with an invoicing and expenses platform: on its Autopilot plans, a gestor files your taxes. NEVIO is a tool: it calculates, explains every figure and leaves the file ready for you to file.",
    },
    metaDescription: "NEVIO o renn: una herramienta que calcula y explica tus impuestos, o una gestoría online que presenta por ti. Precio, gestor y qué incluye.",
    rows: {
      es: (price) => [
        { label: "Precio", nevio: `Gratis para empezar; plan NEVIO ${price} al mes sin IVA, sin permanencia`, other: "Copilot gratis, sin gestor. Con gestor: Autopilot min 40 € al mes con pago anual o 50 € con pago mensual, con 10 facturas y 10 gastos al mes; Autopilot 50 € o 60 €; Autopilot max 70 € o 80 €; más IVA" },
        { label: "Quién presenta los modelos", nevio: nevioCommon.es.files, other: "Un gestor de renn, en los planes Autopilot" },
        { label: "Asesor humano", nevio: "NEVIO explica, no asesora; Ayuda T Pymes, gestoría colaboradora, sí, con un 20 % de descuento", other: "Sí, gestor dedicado en los planes Autopilot" },
        { label: "Si hay un error", nevio: "Cada cifra muestra su regla para que la compruebes antes de presentar", other: "Pagan la multa si el error es suyo, hasta 5.000 € al año en los planes Autopilot" },
        { label: "Cada cifra con su regla oficial", nevio: nevioCommon.es.rules, other: "No lo indican en su web" },
        { label: "Ahorros, jubilación y deducciones", nevio: nevioCommon.es.savings, other: "Señala deducciones no aplicadas; ahorro fiscal proactivo desde el plan Autopilot" },
        { label: "En inglés", nevio: "Sí: la aplicación y las guías", other: "Sí: web y atención en inglés" },
        { label: "Para quién encaja mejor", nevio: "Si quieres entender y controlar tus cifras, y presentar tú", other: "Si quieres que un gestor lo lleve todo por ti" },
      ],
      en: (price) => [
        { label: "Price", nevio: `Free to start; NEVIO plan ${price} a month before VAT, no minimum term`, other: "Copilot free, with no gestor. With a gestor: Autopilot min 40 EUR a month billed yearly or 50 EUR billed monthly, with 10 invoices and 10 expenses a month; Autopilot 50 or 60 EUR; Autopilot max 70 or 80 EUR; plus VAT" },
        { label: "Who files the returns", nevio: nevioCommon.en.files, other: "A renn gestor, on the Autopilot plans" },
        { label: "Human adviser", nevio: "NEVIO explains, it does not advise; Ayuda T Pymes, our partner gestoría, does, at 20% off", other: "Yes, a dedicated gestor on the Autopilot plans" },
        { label: "If there is a mistake", nevio: "Every figure shows its rule so you can check it before you file", other: "They pay the fine if the mistake is theirs, up to 5,000 EUR a year on the Autopilot plans" },
        { label: "Every figure with its official rule", nevio: nevioCommon.en.rules, other: "Not stated on their site" },
        { label: "Savings, retirement and credits", nevio: nevioCommon.en.savings, other: "Flags unclaimed deductions; proactive tax savings from the Autopilot plan" },
        { label: "In English", nevio: "Yes: the app and the guides", other: "Yes: site and support in English" },
        { label: "Best fit", nevio: "If you want to understand and control your figures, and file yourself", other: "If you want a gestor to handle everything for you" },
      ],
    },
    sources: [
      { label: "renn, precios", url: "https://getrenn.com/es/precios" },
      { label: "renn, gestoría online para autónomos", url: "https://getrenn.com/" },
    ],
    checkedOn: checkedTaxdownRenn,
  },
  {
    slug: "taxfix",
    name: "Taxfix",
    intro: {
      es: "Taxfix (antes TaxScouts) es una gestoría online con asesor fiscal personal. NEVIO es una herramienta que calcula y explica tus impuestos para que los presentes tú.",
      en: "Taxfix (formerly TaxScouts) is an online tax firm with a personal tax adviser. NEVIO is a tool that calculates and explains your taxes so you file them yourself.",
    },
    metaDescription: "NEVIO o Taxfix: calcular y presentar tú con cada cifra explicada, o un asesor que presenta por ti. Precio, permanencia y qué incluye cada uno.",
    rows: {
      es: (price) => [
        { label: "Precio", nevio: `Gratis para empezar; plan NEVIO ${price} al mes sin IVA, sin permanencia`, other: "Pack Autónomos Pro 39,90 € al mes más IVA, sin permanencia; Premium 59,90 € más IVA" },
        { label: "Quién presenta los modelos", nevio: nevioCommon.es.files, other: "Tu asesor de Taxfix" },
        { label: "Asesor humano", nevio: "NEVIO explica, no asesora; Ayuda T Pymes, gestoría colaboradora, sí, con un 20 % de descuento", other: "Sí, asesor fiscal personal" },
        { label: "Cada cifra con su regla oficial", nevio: nevioCommon.es.rules, other: "No lo indican en su web" },
        { label: "Para quién encaja mejor", nevio: "Si quieres controlar tus cifras por menos de un tercio del precio", other: "Si quieres un asesor que lo haga por ti" },
      ],
      en: (price) => [
        { label: "Price", nevio: `Free to start; NEVIO plan ${price} a month before VAT, no minimum term`, other: "Pack Autónomos Pro 39.90 EUR a month plus VAT, no minimum term; Premium 59.90 EUR plus VAT" },
        { label: "Who files the returns", nevio: nevioCommon.en.files, other: "Your Taxfix adviser" },
        { label: "Human adviser", nevio: "NEVIO explains, it does not advise; Ayuda T Pymes, our partner gestoría, does, at 20% off", other: "Yes, a personal tax adviser" },
        { label: "Every figure with its official rule", nevio: nevioCommon.en.rules, other: "Not stated on their site" },
        { label: "Best fit", nevio: "If you want to control your figures for under a third of the price", other: "If you want an adviser to do it for you" },
      ],
    },
    sources: [
      { label: "Taxfix, precios gestoría online", url: "https://taxfix.com/es-es/precios-gestoria-online/" },
      { label: "Taxfix, producto autónomos", url: "https://taxfix.com/es-es/producto-autonomos/" },
    ],
    checkedOn: checked,
  },
  {
    slug: "quipu",
    name: "Quipu",
    intro: {
      es: "Quipu es un programa de facturación, gastos y tesorería que prepara tus modelos para que los presentes tú. NEVIO también: la diferencia está en cómo explica cada cifra y en lo que busca para que pagues menos.",
      en: "Quipu is invoicing, expenses and cash software that prepares your returns for you to file. So does NEVIO: the difference is how it explains each figure and what it looks for so you pay less.",
    },
    metaDescription: "NEVIO o Quipu: dos herramientas que preparan tus modelos. Lo que cambia: cada cifra explicada y la búsqueda de lo que te ahorra impuestos.",
    rows: {
      es: (price) => [
        { label: "Precio", nevio: `Gratis para empezar; plan NEVIO ${price} al mes sin IVA, sin permanencia`, other: "Starter 17 € al mes (8,50 € los 3 primeros meses), con los modelos 303 y 130; Solution 30 €; Premium 59 €" },
        { label: "Quién presenta los modelos", nevio: nevioCommon.es.files, other: "Tú, con los modelos que prepara Quipu" },
        { label: "Cada cifra con su regla oficial", nevio: nevioCommon.es.rules, other: "No lo indican en su web" },
        { label: "Movimientos del banco", nevio: nevioCommon.es.bank, other: "Conexión y conciliación bancaria desde el plan Solution" },
        { label: "Ahorros, jubilación y deducciones", nevio: nevioCommon.es.savings, other: "No lo indican en su web" },
        { label: "Para quién encaja mejor", nevio: "Si quieres saber por qué pagas cada euro y dónde puedes pagar menos", other: "Si buscas tesorería, pedidos y albaranes además de impuestos" },
      ],
      en: (price) => [
        { label: "Price", nevio: `Free to start; NEVIO plan ${price} a month before VAT, no minimum term`, other: "Starter 17 EUR a month (8.50 EUR for the first 3 months), with Modelo 303 and 130; Solution 30 EUR; Premium 59 EUR" },
        { label: "Who files the returns", nevio: nevioCommon.en.files, other: "You, with the returns Quipu prepares" },
        { label: "Every figure with its official rule", nevio: nevioCommon.en.rules, other: "Not stated on their site" },
        { label: "Bank movements", nevio: nevioCommon.en.bank, other: "Bank connection and reconciliation from the Solution plan" },
        { label: "Savings, retirement and credits", nevio: nevioCommon.en.savings, other: "Not stated on their site" },
        { label: "Best fit", nevio: "If you want to know why you pay each euro and where you can pay less", other: "If you want cash management, orders and delivery notes on top of taxes" },
      ],
    },
    sources: [{ label: "Quipu, plan de precios", url: "https://getquipu.com/es/plan-de-precios" }],
    checkedOn: checkedTaxdownQuipu,
  },
  {
    slug: "holded",
    name: "Holded",
    intro: {
      es: "Holded es un ERP en la nube: facturación, contabilidad, CRM, proyectos e inventario. NEVIO hace una sola cosa, los impuestos de un autónomo, y la explica casilla por casilla.",
      en: "Holded is a cloud ERP: invoicing, accounting, CRM, projects and inventory. NEVIO does one thing, an autónomo's taxes, and explains it box by box.",
    },
    metaDescription: "NEVIO o Holded: un ERP completo o una herramienta solo para los impuestos de un autónomo, explicada casilla por casilla. Precio y funciones.",
    rows: {
      es: (price) => [
        { label: "Precio", nevio: `Gratis para empezar; plan NEVIO ${price} al mes sin IVA, sin permanencia`, other: "Plan Plus 15 € al mes (7,50 € los 3 primeros meses), sin IVA; Básico 29 €" },
        { label: "Para qué sirve", nevio: "Impuestos y cuota de un autónomo, de principio a fin", other: "Gestión completa de una empresa (ERP)" },
        { label: "Cada cifra con su regla oficial", nevio: nevioCommon.es.rules, other: "No lo indican en su web" },
        { label: "Ahorros, jubilación y deducciones", nevio: nevioCommon.es.savings, other: "No lo indican en su web" },
        { label: "Para quién encaja mejor", nevio: "Si eres autónomo y quieres tus impuestos claros sin aprender un ERP", other: "Si tienes equipo, inventario o proyectos que gestionar" },
      ],
      en: (price) => [
        { label: "Price", nevio: `Free to start; NEVIO plan ${price} a month before VAT, no minimum term`, other: "Plus plan 15 EUR a month (7.50 EUR for the first 3 months), before VAT; Básico 29 EUR" },
        { label: "What it is for", nevio: "An autónomo's taxes and contribution, end to end", other: "Running a whole business (ERP)" },
        { label: "Every figure with its official rule", nevio: nevioCommon.en.rules, other: "Not stated on their site" },
        { label: "Savings, retirement and credits", nevio: nevioCommon.en.savings, other: "Not stated on their site" },
        { label: "Best fit", nevio: "If you are an autónomo and want clear taxes without learning an ERP", other: "If you have a team, stock or projects to manage" },
      ],
    },
    sources: [
      { label: "Holded, precios para autónomos", url: "https://www.holded.com/es/precios?category=autonomos" },
      { label: "Holded, autónomos", url: "https://www.holded.com/es/autonomos" },
    ],
    checkedOn: checked,
  },
  {
    slug: "xolo",
    name: "Xolo",
    intro: {
      es: "Xolo es una gestoría online para autónomos, con atención en español y en inglés. Su plan más barato, Lite, solo factura: el cálculo y la presentación de tus impuestos quedan a tu cargo. NEVIO calcula, explica cada cifra y te deja el fichero listo para presentar.",
      en: "Xolo is an online tax firm for autónomos, with support in Spanish and English. Its cheapest plan, Lite, only invoices: working out and filing your taxes is left to you. NEVIO works them out, explains every figure and leaves the file ready to file.",
    },
    metaDescription: "NEVIO o Xolo: con Xolo Lite calculas y presentas tus impuestos tú solo; NEVIO te los deja calculados y explicados. Precio y condiciones.",
    rows: {
      es: (price) => [
        { label: "Precio", nevio: `Gratis para empezar; plan NEVIO ${price} al mes sin IVA, sin permanencia`, other: "Lite 15 € al mes más IVA, sin presentación de impuestos; con presentación: Local 39 €, Global 59 €, Premium 99 €, más IVA" },
        { label: "Quién calcula tus impuestos", nevio: "NEVIO: el 303, el 130 y cuánto apartar, cada trimestre", other: "En Lite, tú; en Local, Global y Premium, Xolo" },
        { label: "Quién presenta los modelos", nevio: nevioCommon.es.files, other: "En Lite, tú; en los demás planes, Xolo" },
        { label: "Cada cifra con su regla oficial", nevio: nevioCommon.es.rules, other: "No lo indican en su web" },
        { label: "En inglés", nevio: "Sí: la aplicación y las guías", other: "Sí: atención en inglés y en español" },
        { label: "Darse de baja", nevio: "Sin permanencia", other: "Sin permanencia mínima, con 30 días de preaviso: se cobra el mes siguiente" },
        { label: "Para quién encaja mejor", nevio: "Si quieres tus impuestos calculados y explicados, y presentar tú", other: "Si quieres que una gestoría presente por ti, o solo facturar con Lite" },
      ],
      en: (price) => [
        { label: "Price", nevio: `Free to start; NEVIO plan ${price} a month before VAT, no minimum term`, other: "Lite 15 EUR a month plus VAT, no tax filing; with filing: Local 39 EUR, Global 59 EUR, Premium 99 EUR, plus VAT" },
        { label: "Who works out your taxes", nevio: "NEVIO: Modelo 303, Modelo 130 and how much to set aside, every quarter", other: "On Lite, you; on Local, Global and Premium, Xolo" },
        { label: "Who files the returns", nevio: nevioCommon.en.files, other: "On Lite, you; on the other plans, Xolo" },
        { label: "Every figure with its official rule", nevio: nevioCommon.en.rules, other: "Not stated on their site" },
        { label: "In English", nevio: "Yes: the app and the guides", other: "Yes: support in English and Spanish" },
        { label: "Cancelling", nevio: "No minimum term", other: "No minimum term, 30 days' notice: the next month is billed" },
        { label: "Best fit", nevio: "If you want your taxes worked out and explained, and to file yourself", other: "If you want a tax firm to file for you, or only to invoice with Lite" },
      ],
    },
    sources: [
      { label: "Xolo, pricing (Spain)", url: "https://www.xolo.io/es-en/pricing" },
      { label: "Xolo, conditions of the Lite plan", url: "https://www.xolo.io/es-en/faq/xolo-spain/category/lite-plan/article/what-are-the-conditions-of-service-for-the-lite-plan" },
    ],
    checkedOn: { es: "9 de diciembre de 2026", en: "9 December 2026" },
  },
];

export function comparisonBySlug(slug: string): Comparison | undefined {
  return comparisons.find((item) => item.slug === slug);
}
