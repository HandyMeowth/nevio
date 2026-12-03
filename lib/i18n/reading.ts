import type { UiLocale } from "@/lib/i18n/locale";

export type ReadingText = {
  read: string;
  reading: string;
  readAgain: string;
  consentTitle: string;
  consentIntro: string;
  consentPoints: readonly string[];
  agree: string;
  notNow: string;
  saving: string;
  consentFailed: string;
  resultTitle: string;
  resultNote: string;
  kinds: Record<"invoice" | "receipt" | "other" | "unreadable", string>;
  labels: { date: string; base: string; vat: string; withholding: string; total: string; payable: string };
  notPrinted: string;
  severalRates: string;
  checkMatch: string;
  checkDiffers: string;
  nothingToApply: string;
  applyTitle: string;
  vatChoice: string;
  chooseVat: string;
  withholdingChoice: string;
  chooseWithholding: string;
  apply: string;
  applied: string;
  remaining: (left: number, limit: number) => string;
  errors: Record<"missing" | "no-transaction" | "no-consent" | "limit" | "not-configured" | "failed" | "read" | "save" | "choice" | "plan", string>;
  withdrawTitle: string;
  withdrawNote: string;
  withdraw: string;
};

export const readingText: Record<UiLocale, ReadingText> = {
  en: {
    read: "Read the document",
    reading: "Reading…",
    readAgain: "Read again",
    consentTitle: "Before NEVIO reads a document",
    consentIntro: "To read an invoice or a receipt, NEVIO sends the whole file to OpenAI, the company that runs the language model. Read what that means, then decide.",
    consentPoints: [
      "The file is sent as it is: it can show names, addresses and tax identifiers of you and of your clients or suppliers.",
      "NEVIO asks for the figures only (date, base, VAT, withholding, total) and asks OpenAI not to store the request.",
      "Nothing is saved until you check the figures and press Apply. The reading can be wrong.",
      "Only the documents you choose are sent, one at a time, when you press the button.",
    ],
    agree: "I agree, turn on document reading",
    notNow: "Not now",
    saving: "Saving…",
    consentFailed: "Your choice could not be saved. Try again.",
    resultTitle: "What was read",
    resultNote: "Transcribed by a language model. Check it against the document. NEVIO calculates your estimates from the bank amount, not from these figures.",
    kinds: { invoice: "Invoice", receipt: "Receipt", other: "This does not look like an invoice or a receipt.", unreadable: "The document could not be read. Try a sharper photo." },
    labels: { date: "Date", base: "Base", vat: "VAT", withholding: "Withholding", total: "Total", payable: "To pay or receive" },
    notPrinted: "not printed",
    severalRates: "Several VAT rates on this document. NEVIO handles one rate per movement: choose it yourself.",
    checkMatch: "The amount on the document matches the bank movement.",
    checkDiffers: "The amount on the document is not the amount of the bank movement. Check that this is the right document.",
    nothingToApply: "Nothing to apply from this document.",
    applyTitle: "Apply to the movement",
    vatChoice: "VAT of this movement",
    chooseVat: "Choose the VAT",
    withholdingChoice: "Income tax withheld by the client",
    chooseWithholding: "Choose the withholding",
    apply: "Apply to the movement",
    applied: "Saved on the movement. It is now marked as business.",
    remaining: (left, limit) => `${left} of ${limit} readings left today.`,
    errors: {
      missing: "That document was not found.",
      "no-transaction": "Attach the document to a movement first.",
      "no-consent": "Turn on document reading first.",
      limit: "The daily limit is reached. Come back tomorrow.",
      "not-configured": "Document reading is not set up on this site yet.",
      failed: "The document could not be read. The reading was counted. Try again in a moment.",
      read: "The document could not be opened. Try again.",
      save: "The choice could not be saved. Try again.",
      choice: "Choose the VAT and, for a receipt, the withholding.",
      plan: "This is part of the NEVIO plan. Subscribe in Settings.",
    },
    withdrawTitle: "Turn off document reading",
    withdrawNote: "No document is sent to OpenAI until you turn it on again.",
    withdraw: "Turn off",
  },
  es: {
    read: "Leer el documento",
    reading: "Leyendo…",
    readAgain: "Leer de nuevo",
    consentTitle: "Antes de que NEVIO lea un documento",
    consentIntro: "Para leer una factura o un ticket, NEVIO envía el archivo completo a OpenAI, la empresa que gestiona el modelo de lenguaje. Lee lo que implica y decide.",
    consentPoints: [
      "El archivo se envía tal cual: puede mostrar nombres, direcciones y NIF tuyos y de tus clientes o proveedores.",
      "NEVIO solo pide las cifras (fecha, base, IVA, retención, total) y pide a OpenAI que no almacene la petición.",
      "No se guarda nada hasta que compruebas las cifras y pulsas Aplicar. La lectura puede ser incorrecta.",
      "Solo se envían los documentos que eliges, de uno en uno, cuando pulsas el botón.",
    ],
    agree: "Acepto, activar la lectura de documentos",
    notNow: "Ahora no",
    saving: "Guardando…",
    consentFailed: "No se ha podido guardar tu elección. Inténtalo de nuevo.",
    resultTitle: "Lo que se ha leído",
    resultNote: "Transcrito por un modelo de lenguaje. Compruébalo con el documento. NEVIO calcula tus estimaciones a partir del importe del banco, no de estas cifras.",
    kinds: { invoice: "Factura", receipt: "Ticket", other: "No parece una factura ni un ticket.", unreadable: "No se ha podido leer el documento. Prueba con una foto más nítida." },
    labels: { date: "Fecha", base: "Base", vat: "IVA", withholding: "Retención", total: "Total", payable: "A pagar o cobrar" },
    notPrinted: "no figura",
    severalRates: "Hay varios tipos de IVA en este documento. NEVIO admite un tipo por movimiento: elígelo tú.",
    checkMatch: "El importe del documento coincide con el movimiento del banco.",
    checkDiffers: "El importe del documento no es el del movimiento del banco. Comprueba que es el documento correcto.",
    nothingToApply: "No hay nada que aplicar de este documento.",
    applyTitle: "Aplicar al movimiento",
    vatChoice: "IVA de este movimiento",
    chooseVat: "Elige el IVA",
    withholdingChoice: "IRPF retenido por el cliente",
    chooseWithholding: "Elige la retención",
    apply: "Aplicar al movimiento",
    applied: "Guardado en el movimiento. Ahora está marcado como actividad.",
    remaining: (left, limit) => `Te quedan ${left} de ${limit} lecturas hoy.`,
    errors: {
      missing: "No se ha encontrado ese documento.",
      "no-transaction": "Asocia primero el documento a un movimiento.",
      "no-consent": "Activa primero la lectura de documentos.",
      limit: "Has llegado al límite diario. Vuelve mañana.",
      "not-configured": "La lectura de documentos aún no está configurada en este sitio.",
      failed: "No se ha podido leer el documento. La lectura se ha contado. Inténtalo de nuevo en un momento.",
      read: "No se ha podido abrir el documento. Inténtalo de nuevo.",
      save: "No se ha podido guardar la elección. Inténtalo de nuevo.",
      choice: "Elige el IVA y, si es un cobro, la retención.",
      plan: "Esto forma parte del plan NEVIO. Suscríbete en Ajustes.",
    },
    withdrawTitle: "Desactivar la lectura de documentos",
    withdrawNote: "No se envía ningún documento a OpenAI hasta que la actives de nuevo.",
    withdraw: "Desactivar",
  },
};
