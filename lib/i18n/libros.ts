import type { UiLocale } from "@/lib/i18n/locale";

type LibrosText = {
  section: string;
  title: string;
  intro: string;
  counts: (invoices: number, payments: number) => string;
  missingSupplier: (count: number) => string;
  missingVat: (count: number) => string;
  steps: readonly string[];
  choices: string;
  quarter: string;
  quarterOption: (quarter: number) => string;
  activityType: string;
  professional: string;
  business: string;
  iae: string;
  iaeHint: string;
  download: string;
  dossier: string;
  dossierHint: string;
  demo: string;
  dossierExample: string;
  sources: string;
  errors: Record<"taxid" | "name" | "activity" | "read" | "plan", string>;
};

export const librosText: Record<UiLocale, LibrosText> = {
  en: {
    section: "Record books (libros registro)",
    title: "Record books for the AEAT",
    intro: "Your invoices issued and your business payments in the official AEAT format: one Excel file with the sheets EXPEDIDAS_INGRESOS and RECIBIDAS_GASTOS, joint for VAT and income tax.",
    counts: (invoices, payments) => `${invoices} invoice line${invoices === 1 ? "" : "s"} issued and ${payments} payment${payments === 1 ? "" : "s"} this year.`,
    missingSupplier: (count) => `${count} payment${count === 1 ? " lacks" : "s lack"} the supplier's tax id or invoice number. Add them in Transactions, or the Sede will reject ${count === 1 ? "that line" : "those lines"}.`,
    missingVat: (count) => `${count} payment${count === 1 ? " has" : "s have"} no VAT stated and ${count === 1 ? "is" : "are"} left out.`,
    steps: [
      "Download the file. It covers 1 January to the end of the quarter you choose.",
      "On the AEAT site, import it where you need it: the Modelo 303 help service, the Modelo 130 form, or section D1 of Renta Web for the annual return.",
      "Check what the Sede reads, then fill in the form there. NEVIO files nothing.",
    ],
    choices: "The file assumes: estimación directa, joint books (Orden HAC/773/2019, article 12), general VAT regime, the payment date as invoice and receipt date, and Social Security contributions as entries without invoice.",
    quarter: "Up to the end of",
    quarterOption: (quarter) => `Quarter ${quarter}`,
    activityType: "Activity",
    professional: "Professional (A05)",
    business: "Business (A03)",
    iae: "IAE group or heading",
    iaeHint: "4 characters, as in your census declaration. For example 0751.",
    download: "Download the record books",
    dossier: "Download the dossier for my gestor (ZIP)",
    dossierHint: "For your gestor, in Spanish: these record books, the quarter's Modelo 303 boxes, the Modelo 349 operators and the invoices issued in the quarter as PDF. You send it yourself; NEVIO keeps nothing of what you type above.",
    demo: "In the demo the file cannot be downloaded.",
    dossierExample: "See what your gestor reads first: the dossier's summary (LEEME.txt, in Spanish)",
    sources: "AEAT record design and template, consulted 7 December 2026.",
    errors: {
      taxid: "That NIF or NIE is not valid. Check the digits and the letter.",
      name: "Write your surnames and first name.",
      activity: "Choose the activity, the quarter and an IAE heading of 4 characters at most.",
      read: "Your invoices or payments could not be read. Try again.",
      plan: "The record books are part of the NEVIO plan. Subscribe in Settings.",
    },
  },
  es: {
    section: "Libros registro",
    title: "Libros registro para la AEAT",
    intro: "Tus facturas emitidas y tus pagos de la actividad en el formato oficial de la AEAT: un Excel con las hojas EXPEDIDAS_INGRESOS y RECIBIDAS_GASTOS, unificado para IVA e IRPF.",
    counts: (invoices, payments) => `${invoices} línea${invoices === 1 ? "" : "s"} de facturas emitidas y ${payments} pago${payments === 1 ? "" : "s"} este año.`,
    missingSupplier: (count) => `${count} pago${count === 1 ? "" : "s"} sin NIF o número de factura del proveedor. Añádelos en Movimientos o la Sede rechazará ${count === 1 ? "esa línea" : "esas líneas"}.`,
    missingVat: (count) => `${count} pago${count === 1 ? "" : "s"} sin IVA indicado ${count === 1 ? "queda" : "quedan"} fuera.`,
    steps: [
      "Descarga el fichero. Va del 1 de enero al final del trimestre que elijas.",
      "En la Sede de la AEAT, impórtalo donde lo necesites: el servicio de ayuda del modelo 303, el formulario del modelo 130 o el apartado D1 de Renta Web para la declaración anual.",
      "Revisa lo que lee la Sede y rellena allí el modelo. NEVIO no presenta nada.",
    ],
    choices: "El fichero supone: estimación directa, llevanza conjunta (Orden HAC/773/2019, artículo 12), régimen general del IVA, la fecha del pago como fecha de factura y de recepción, y las cuotas de autónomo como asientos sin factura.",
    quarter: "Hasta el final del",
    quarterOption: (quarter) => `${quarter}.º trimestre`,
    activityType: "Actividad",
    professional: "Profesional (A05)",
    business: "Empresarial (A03)",
    iae: "Grupo o epígrafe del IAE",
    iaeHint: "4 caracteres, como en tu declaración censal. Por ejemplo 0751.",
    download: "Descargar los libros registro",
    dossier: "Descargar el dossier para mi gestor (ZIP)",
    dossierHint: "Para tu gestor: estos libros registro, las casillas del Modelo 303 del trimestre, los operadores del Modelo 349 y las facturas emitidas en el trimestre en PDF. Lo envías tú; NEVIO no guarda lo que escribes arriba.",
    demo: "En la demo no se puede descargar el fichero.",
    dossierExample: "Mira lo primero que lee tu gestor: el resumen del dossier (LEEME.txt)",
    sources: "Diseño de registro y plantilla de la AEAT, consultados el 7 de diciembre de 2026.",
    errors: {
      taxid: "Ese NIF o NIE no es válido. Revisa los números y la letra.",
      name: "Escribe tus apellidos y tu nombre.",
      activity: "Elige la actividad, el trimestre y un epígrafe del IAE de 4 caracteres como máximo.",
      read: "No se pudieron leer tus facturas o pagos. Inténtalo de nuevo.",
      plan: "Los libros registro forman parte del plan NEVIO. Suscríbete en Ajustes.",
    },
  },
};
