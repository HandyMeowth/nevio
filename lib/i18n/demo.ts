import type { UiLocale } from "@/lib/i18n/locale";

/** The invented person whose figures the demo shows. */
export const demoPerson = "Ana";

export type DemoText = {
  notice: string;
  demoTag: string;
  back: string;
  sample: string;
  ctaTitle: string;
  ctaBody: string;
  cta: string;
  tourTitle: string;
  tour: string;
  about: string;
  readOnly: string;
  liveHere: string;
  fields: { name: string; language: string; country: string; timezone: string; plan: string };
  planValue: string;
  question: string;
  answer: (vat: string, dueOn: string) => string;
  chat: {
    typing: string;
    placeholder: string;
    cta: string;
    suggestionsTitle: string;
    replay: string;
    /** Questions whose answer NEVIO can write from Ana's own figures. */
    turns: (figures: { vat: string; incomeTax: string; total: string; dueOn: string; model: string; income: string; expenses: string }) => readonly { question: string; answer: string }[];
  };
  docs: { title: string; rows: readonly { file: string; added: string; attached: string }[] };
};

export const demoText: Record<UiLocale, DemoText> = {
  en: {
    notice: "Sample data. Ana does not exist, and nothing here is saved.",
    demoTag: "Demo",
    back: "Back to the NEVIO home",
    sample: "Ana's figures, an invented self-employed designer in Madrid who invoices around 2.500 € a month.",
    ctaTitle: "See it with your own figures",
    ctaBody: "Create a free account, import a file from your bank and NEVIO does the same with your movements.",
    cta: "Create a free account",
    tourTitle: "The whole panel",
    tour: "Every section on the left is open. It is the same panel you get with an account, with Ana's movements instead of yours.",
    about: "What this page is for",
    readOnly: "In the demo this screen is read-only: nothing is imported, edited or filed.",
    liveHere: "With an account, this screen works on your own movements.",
    fields: { name: "Name", language: "Language", country: "Country", timezone: "Time zone", plan: "Plan" },
    planValue: "Free plan",
    question: "How much should I set aside for this quarter's VAT?",
    chat: {
      typing: "NEVIO AI is writing",
      placeholder: "Ask about your own figures",
      cta: "Create a free account to ask",
      suggestionsTitle: "Try a question",
      replay: "Play it again",
      turns: (figures) => [
        {
          question: "How much should I set aside for this quarter?",
          answer: `${figures.total} in all: ${figures.vat} of VAT for the quarter and ${figures.incomeTax} to set aside for income tax since 1 January. That second figure is deliberately prudent and is not the payment on account: your Modelo 130 comes out the same or lower. The next filing is Modelo ${figures.model}, due ${figures.dueOn}.`,
        },
        {
          question: "Why does my Modelo 303 come out at that?",
          answer: `The VAT you charged on the invoices of the quarter, minus the deductible VAT on your expenses. You can see it box by box on the Taxes screen, with the rule and its official source under each figure.`,
        },
        {
          question: "How is my year going?",
          answer: `You have invoiced ${figures.income} and spent ${figures.expenses} on the activity since 1 January. Those are bank labels, not tax figures: the Taxes screen turns them into the boxes of each model.`,
        },
        {
          question: "What do I have to file next, and when?",
          answer: `Modelo ${figures.model}, due ${figures.dueOn}. NEVIO shows the dates and their official source; it does not know what you have already filed, and it files nothing for you.`,
        },
      ],
    },
    answer: (vat, dueOn) =>
      `NEVIO works it out from your own movements: ${vat} of VAT for the quarter, to be filed by ${dueOn}. The figure comes from the invoices you issued and the expenses whose VAT is deductible, and you can see it box by box on the Taxes screen. NEVIO AI explains the figure; it does not calculate it and it files nothing.`,
    docs: {
      title: "Ana's records",
      rows: [
        { file: "factura-2026-001.pdf", added: "2026-01-04", attached: "Transfer Estudio Marina SL" },
        { file: "alquiler-despacho.pdf", added: "2026-02-12", attached: "Office rent" },
        { file: "ticket-material.jpg", added: "2026-03-03", attached: "" },
      ],
    },
  },
  es: {
    notice: "Datos de ejemplo. Ana no existe y aquí no se guarda nada.",
    demoTag: "Demo",
    back: "Volver al inicio de NEVIO",
    sample: "Cifras de Ana, una diseñadora autónoma ficticia de Madrid que factura unos 2.500 € al mes.",
    ctaTitle: "Míralo con tus propias cifras",
    ctaBody: "Crea una cuenta gratis, importa un fichero de tu banco y NEVIO hace lo mismo con tus movimientos.",
    cta: "Crear una cuenta gratis",
    tourTitle: "El panel completo",
    tour: "Todas las secciones de la izquierda están abiertas. Es el mismo panel que tendrás con una cuenta, con los movimientos de Ana en lugar de los tuyos.",
    about: "Para qué sirve esta página",
    readOnly: "En la demo esta pantalla es de solo lectura: no se importa, no se edita y no se presenta nada.",
    liveHere: "Con una cuenta, esta pantalla trabaja sobre tus propios movimientos.",
    fields: { name: "Nombre", language: "Idioma", country: "País", timezone: "Zona horaria", plan: "Plan" },
    planValue: "Plan gratuito",
    question: "¿Cuánto tengo que apartar para el IVA de este trimestre?",
    chat: {
      typing: "NEVIO AI está escribiendo",
      placeholder: "Pregunta por tus propias cifras",
      cta: "Crea una cuenta gratis para preguntar",
      suggestionsTitle: "Prueba una pregunta",
      replay: "Verlo otra vez",
      turns: (figures) => [
        {
          question: "¿Cuánto tengo que apartar este trimestre?",
          answer: `${figures.total} en total: ${figures.vat} de IVA del trimestre y ${figures.incomeTax} que conviene apartar para el IRPF desde el 1 de enero. Esa segunda cifra es prudente a propósito y no es el pago fraccionado: tu Modelo 130 sale igual o más bajo. Lo siguiente que presentas es el Modelo ${figures.model}, hasta el ${figures.dueOn}.`,
        },
        {
          question: "¿Por qué mi Modelo 303 da ese resultado?",
          answer: `Es el IVA que repercutiste en las facturas del trimestre menos el IVA deducible de tus gastos. Lo puedes ver casilla a casilla en la pantalla de Impuestos, con la regla y su fuente oficial debajo de cada cifra.`,
        },
        {
          question: "¿Cómo va mi año?",
          answer: `Llevas ${figures.income} facturados y ${figures.expenses} de gastos de la actividad desde el 1 de enero. Son etiquetas del banco, no cifras fiscales: la pantalla de Impuestos las convierte en las casillas de cada modelo.`,
        },
        {
          question: "¿Qué tengo que presentar próximamente y cuándo?",
          answer: `El Modelo ${figures.model}, hasta el ${figures.dueOn}. NEVIO muestra las fechas y su fuente oficial; no sabe lo que ya has presentado y no presenta nada por ti.`,
        },
      ],
    },
    answer: (vat, dueOn) =>
      `NEVIO lo calcula con tus propios movimientos: ${vat} de IVA del trimestre, a presentar antes del ${dueOn}. La cifra sale de las facturas que has emitido y de los gastos con IVA deducible, y la puedes ver casilla a casilla en la pantalla de Impuestos. NEVIO AI explica la cifra; no la calcula y no presenta nada.`,
    docs: {
      title: "Los justificantes de Ana",
      rows: [
        { file: "factura-2026-001.pdf", added: "2026-01-04", attached: "Transferencia Estudio Marina SL" },
        { file: "alquiler-despacho.pdf", added: "2026-02-12", attached: "Alquiler despacho" },
        { file: "ticket-material.jpg", added: "2026-03-03", attached: "" },
      ],
    },
  },
};
