import type { UiLocale } from "@/lib/i18n/locale";

type RecordsText = {
  title: string;
  intro: string;
  none: string;
  count: (records: number, cancellations: number) => string;
  intact: string;
  broken: (sequence: number) => string;
  last: string;
  notSent: string;
  more: string;
};

export const recordsText: Record<UiLocale, RecordsText> = {
  en: {
    title: "Invoicing records (Veri*Factu)",
    intro: "Each invoice you issue gets a record chained to the previous one by its hash, as Real Decreto 1007/2023 asks. Deleting the last invoice adds a cancellation record: nothing disappears.",
    none: "No record yet. The first invoice you issue starts the chain.",
    count: (records, cancellations) => `${records} record${records === 1 ? "" : "s"}${cancellations > 0 ? `, ${cancellations} of them cancellation${cancellations === 1 ? "" : "s"}` : ""}.`,
    intact: "Chain checked: every hash matches.",
    broken: (sequence) => `The chain breaks at record ${sequence}. Write to us before issuing another invoice.`,
    last: "Last hash",
    notSent: "NEVIO does not send these records to the AEAT yet and prints no QR code: the obligation starts on 6 October 2028 (Real Decreto-ley 43/2026). NEVIO will be ready before that date.",
    more: "NEVIO and Veri*Factu",
  },
  es: {
    title: "Registros de facturación (Veri*Factu)",
    intro: "Cada factura que emites genera un registro encadenado al anterior por su huella, como pide el Real Decreto 1007/2023. Borrar la última factura añade un registro de anulación: nada desaparece.",
    none: "Aún no hay registros. La primera factura que emitas abre la cadena.",
    count: (records, cancellations) => `${records} registro${records === 1 ? "" : "s"}${cancellations > 0 ? `, ${cancellations} de anulación` : ""}.`,
    intact: "Cadena comprobada: todas las huellas coinciden.",
    broken: (sequence) => `La cadena se rompe en el registro ${sequence}. Escríbenos antes de emitir otra factura.`,
    last: "Última huella",
    notSent: "NEVIO aún no envía estos registros a la AEAT ni imprime el código QR: la obligación empieza el 6 de octubre de 2028 (Real Decreto-ley 43/2026). NEVIO estará listo antes de esa fecha.",
    more: "NEVIO y Veri*Factu",
  },
};
