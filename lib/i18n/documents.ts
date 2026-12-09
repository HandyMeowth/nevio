import type { UiLocale } from "@/lib/i18n/locale";

export type DocumentsText = {
  eyebrow: string;
  title: string;
  intro: string;
  uploadTitle: string;
  file: string;
  fileHint: string;
  forTransaction: string;
  withoutTransaction: string;
  upload: string;
  uploading: string;
  uploaded: string;
  listTitle: string;
  empty: string;
  thFile: string;
  thAdded: string;
  thTransaction: string;
  thAction: string;
  notAttached: string;
  chooseTransaction: string;
  attach: string;
  detach: string;
  saving: string;
  download: string;
  delete: string;
  deleteConfirm: string;
  deleting: string;
  cancel: string;
  loadFailed: string;
  coverageTitle: (year: number) => string;
  coverage: (withDocument: number, business: number) => string;
  coverageComplete: string;
  coverageNote: string;
  coverageLink: string;
  types: Record<"application/pdf" | "image/jpeg" | "image/png", string>;
  errors: Record<"no-file" | "empty" | "too-large" | "type" | "transaction" | "save" | "delete" | "missing" | "read", string>;
  /** Shown on the transactions page. */
  addForTransaction: string;
  countForTransaction: (count: number) => string;
};

export const documentsText: Record<UiLocale, DocumentsText> = {
  en: {
    eyebrow: "Records",
    title: "Documents",
    intro: "Keep your invoices and receipts next to your bank movements. NEVIO reads a document only when you ask it to, and saves no figure until you have checked it.",
    uploadTitle: "Add a document",
    file: "File",
    fileHint: "PDF, JPG or PNG. Up to 4 MB.",
    forTransaction: "It will be attached to this movement:",
    withoutTransaction: "It will not be attached to a movement. You can attach it later.",
    upload: "Upload document",
    uploading: "Uploading…",
    uploaded: "Document saved.",
    listTitle: "Your documents",
    empty: "No document yet.",
    thFile: "File",
    thAdded: "Added",
    thTransaction: "Movement",
    thAction: "Action",
    notAttached: "Not attached",
    chooseTransaction: "Choose a movement",
    attach: "Attach",
    detach: "Detach",
    saving: "Saving…",
    download: "Download",
    delete: "Delete",
    deleteConfirm: "Delete this document? The file is erased and cannot be recovered.",
    deleting: "Deleting…",
    cancel: "Cancel",
    loadFailed: "Your documents could not be read. Reload the page.",
    coverageTitle: (year) => `Business movements of ${year}`,
    coverage: (withDocument, business) => `${withDocument} of ${business} have a document.`,
    coverageComplete: "Every business movement has a document.",
    coverageNote: "A bank line is not proof of an expense or an income. Keep the invoice or the receipt with each business movement.",
    coverageLink: "See business movements",
    types: { "application/pdf": "PDF", "image/jpeg": "JPG", "image/png": "PNG" },
    errors: {
      "no-file": "Choose a file.",
      empty: "The file is empty.",
      "too-large": "The file is larger than 4 MB.",
      type: "Only PDF, JPG and PNG files are accepted.",
      transaction: "That movement was not found.",
      save: "The document could not be saved. Try again.",
      delete: "The document could not be deleted. Try again.",
      missing: "That document was not found.",
      read: "Your documents could not be read. Try again.",
    },
    addForTransaction: "Add document",
    countForTransaction: (count) => (count === 1 ? "1 document" : `${count} documents`),
  },
  es: {
    eyebrow: "Justificantes",
    title: "Documentos",
    intro: "Guarda tus facturas y tickets junto a tus movimientos bancarios. NEVIO solo lee un documento cuando se lo pides, y no guarda ninguna cifra hasta que la compruebas.",
    uploadTitle: "Añadir un documento",
    file: "Archivo",
    fileHint: "PDF, JPG o PNG. Hasta 4 MB.",
    forTransaction: "Se asociará a este movimiento:",
    withoutTransaction: "No se asociará a ningún movimiento. Puedes asociarlo más tarde.",
    upload: "Subir documento",
    uploading: "Subiendo…",
    uploaded: "Documento guardado.",
    listTitle: "Tus documentos",
    empty: "Aún no hay documentos.",
    thFile: "Archivo",
    thAdded: "Añadido",
    thTransaction: "Movimiento",
    thAction: "Acción",
    notAttached: "Sin asociar",
    chooseTransaction: "Elige un movimiento",
    attach: "Asociar",
    detach: "Desasociar",
    saving: "Guardando…",
    download: "Descargar",
    delete: "Eliminar",
    deleteConfirm: "¿Eliminar este documento? El archivo se borra y no se puede recuperar.",
    deleting: "Eliminando…",
    cancel: "Cancelar",
    loadFailed: "No se han podido leer tus documentos. Recarga la página.",
    coverageTitle: (year) => `Movimientos de actividad de ${year}`,
    coverage: (withDocument, business) => `${withDocument} de ${business} tienen un documento.`,
    coverageComplete: "Todos los movimientos de actividad tienen un documento.",
    coverageNote: "Una línea del banco no acredita un gasto ni un ingreso. Guarda la factura o el ticket con cada movimiento de actividad.",
    coverageLink: "Ver los movimientos de actividad",
    types: { "application/pdf": "PDF", "image/jpeg": "JPG", "image/png": "PNG" },
    errors: {
      "no-file": "Elige un archivo.",
      empty: "El archivo está vacío.",
      "too-large": "El archivo supera los 4 MB.",
      type: "Solo se aceptan archivos PDF, JPG y PNG.",
      transaction: "No se ha encontrado ese movimiento.",
      save: "No se ha podido guardar el documento. Inténtalo de nuevo.",
      delete: "No se ha podido eliminar el documento. Inténtalo de nuevo.",
      missing: "No se ha encontrado ese documento.",
      read: "No se han podido leer tus documentos. Inténtalo de nuevo.",
    },
    addForTransaction: "Añadir documento",
    countForTransaction: (count) => (count === 1 ? "1 documento" : `${count} documentos`),
  },
};
