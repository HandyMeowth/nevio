import type { UiLocale } from "@/lib/i18n/locale";

export type CopilotText = {
  eyebrow: string;
  title: string;
  intro: string;
  consentTitle: string;
  consentIntro: string;
  sentTitle: string;
  sent: readonly string[];
  notSentTitle: string;
  notSent: readonly string[];
  consentProvider: string;
  consentLimits: string;
  agree: string;
  saving: string;
  consentFailed: string;
  askTitle: string;
  emptyChat: string;
  questionLabel: string;
  questionHint: (max: number) => string;
  examplesTitle: string;
  examples: readonly string[];
  ask: string;
  asking: string;
  remaining: (left: number, limit: number) => string;
  answerTitle: string;
  yourQuestion: string;
  answerNote: string;
  errors: Record<"empty" | "too-long" | "no-consent" | "limit" | "not-configured" | "failed" | "store" | "plan", string>;
  withdrawTitle: string;
  withdrawNote: string;
  withdraw: string;
  notConfigured: string;
  loadFailed: string;
};

export const copilotText: Record<UiLocale, CopilotText> = {
  en: {
    eyebrow: "Assistant",
    title: "NEVIO AI",
    intro: "Ask about the figures NEVIO calculated for you. NEVIO AI explains them in plain words. It calculates no tax and files nothing.",
    consentTitle: "Before your first question",
    consentIntro: "To answer, NEVIO sends your question and a summary of your figures to OpenAI, the company that runs the language model. Read what is sent, then decide.",
    sentTitle: "What is sent",
    sent: [
      "The question you type.",
      "Totals of the year from your bank movements: income, expenses, tax and social payments, net.",
      "Your estimates: amount to set aside, Modelo 303 of the current quarter, figures proposed for Modelo 130.",
      "Whether you are salaried, self-employed, and registered for VAT. The next filing dates.",
    ],
    notSentTitle: "What is never sent",
    notSent: [
      "Your name, your email, your business name.",
      "Bank descriptions, account names, IBAN digits, or any single movement.",
      "Your files.",
    ],
    consentProvider: "NEVIO asks OpenAI not to keep the request, and does not keep your questions or the answers: they disappear when you leave the page.",
    consentLimits: "An answer can be wrong. It is not tax advice. Check with your asesor before you act on it.",
    agree: "I agree, turn on NEVIO AI",
    saving: "Saving…",
    consentFailed: "Your choice could not be saved. Try again.",
    askTitle: "Your question",
    emptyChat: "Ask about your own figures: what to set aside, why a model comes out at that amount, what is due next.",
    questionLabel: "Question",
    questionHint: (max) => `Up to ${max} characters. Do not type names, IBANs or other personal data.`,
    examplesTitle: "Examples",
    examples: ["What is in the amount to set aside?", "Why is my Modelo 303 result what it is?", "What do I have to file next, and when?"],
    ask: "Ask NEVIO AI",
    asking: "Thinking…",
    remaining: (left, limit) => `${left} of ${limit} questions left today.`,
    answerTitle: "Answer",
    yourQuestion: "Your question",
    answerNote: "Written by a language model from NEVIO's estimates. It can be wrong. Not tax advice.",
    errors: {
      empty: "Type a question.",
      "too-long": "The question is too long. Shorten it.",
      "no-consent": "Turn on NEVIO AI first.",
      limit: "The daily limit is reached. Come back tomorrow.",
      "not-configured": "NEVIO AI is not set up on this site yet.",
      failed: "NEVIO AI could not answer. The question was counted. Try again in a moment.",
      store: "Your figures could not be read. Try again.",
      plan: "This is part of the NEVIO plan. Subscribe in Settings.",
    },
    withdrawTitle: "Turn off NEVIO AI",
    withdrawNote: "Nothing more is sent to OpenAI until you turn it on again.",
    withdraw: "Turn off",
    notConfigured: "NEVIO AI is not set up on this site yet. Nothing is sent.",
    loadFailed: "NEVIO AI could not read your settings. Reload the page.",
  },
  es: {
    eyebrow: "Asistente",
    title: "NEVIO AI",
    intro: "Pregunta por las cifras que NEVIO ha calculado para ti. NEVIO AI las explica con palabras sencillas. No calcula ningún impuesto y no presenta nada.",
    consentTitle: "Antes de tu primera pregunta",
    consentIntro: "Para responder, NEVIO envía tu pregunta y un resumen de tus cifras a OpenAI, la empresa que gestiona el modelo de lenguaje. Lee qué se envía y decide.",
    sentTitle: "Qué se envía",
    sent: [
      "La pregunta que escribes.",
      "Totales del año de tus movimientos bancarios: ingresos, gastos, pagos de impuestos y Seguridad Social, neto.",
      "Tus estimaciones: importe a reservar, Modelo 303 del trimestre actual, cifras propuestas para el Modelo 130.",
      "Si trabajas por cuenta ajena, por cuenta propia y si estás dado de alta en IVA. Las próximas fechas de presentación.",
    ],
    notSentTitle: "Qué no se envía nunca",
    notSent: [
      "Tu nombre, tu correo, el nombre de tu actividad.",
      "Conceptos del banco, nombres de cuentas, dígitos del IBAN ni ningún movimiento suelto.",
      "Tus archivos.",
    ],
    consentProvider: "NEVIO pide a OpenAI que no conserve la petición, y no guarda tus preguntas ni las respuestas: desaparecen al salir de la página.",
    consentLimits: "Una respuesta puede ser incorrecta. No es asesoramiento fiscal. Consulta a tu asesor antes de actuar.",
    agree: "Acepto, activar NEVIO AI",
    saving: "Guardando…",
    consentFailed: "No se ha podido guardar tu elección. Inténtalo de nuevo.",
    askTitle: "Tu pregunta",
    emptyChat: "Pregunta sobre tus propias cifras: cuánto apartar, por qué un modelo sale así, qué toca presentar.",
    questionLabel: "Pregunta",
    questionHint: (max) => `Hasta ${max} caracteres. No escribas nombres, IBAN ni otros datos personales.`,
    examplesTitle: "Ejemplos",
    examples: ["¿Qué incluye el importe a reservar?", "¿Por qué mi Modelo 303 da ese resultado?", "¿Qué tengo que presentar próximamente y cuándo?"],
    ask: "Preguntar a NEVIO AI",
    asking: "Pensando…",
    remaining: (left, limit) => `Te quedan ${left} de ${limit} preguntas hoy.`,
    answerTitle: "Respuesta",
    yourQuestion: "Tu pregunta",
    answerNote: "Escrita por un modelo de lenguaje a partir de las estimaciones de NEVIO. Puede ser incorrecta. No es asesoramiento fiscal.",
    errors: {
      empty: "Escribe una pregunta.",
      "too-long": "La pregunta es demasiado larga. Acórtala.",
      "no-consent": "Activa primero NEVIO AI.",
      limit: "Has llegado al límite diario. Vuelve mañana.",
      "not-configured": "NEVIO AI aún no está configurado en este sitio.",
      failed: "NEVIO AI no ha podido responder. La pregunta se ha contado. Inténtalo de nuevo en un momento.",
      store: "No se han podido leer tus cifras. Inténtalo de nuevo.",
      plan: "Esto forma parte del plan NEVIO. Suscríbete en Ajustes.",
    },
    withdrawTitle: "Desactivar NEVIO AI",
    withdrawNote: "No se envía nada más a OpenAI hasta que lo actives de nuevo.",
    withdraw: "Desactivar",
    notConfigured: "NEVIO AI aún no está configurado en este sitio. No se envía nada.",
    loadFailed: "NEVIO AI no ha podido leer tu configuración. Recarga la página.",
  },
};
