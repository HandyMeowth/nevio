import type { UiLocale } from "@/lib/i18n/locale";

export const rentaFilingText: Record<UiLocale, { title: string; steps: readonly string[]; books: string; savings: string; guide: string }> = {
  en: {
    title: "When the campaign opens: file it in four steps",
    steps: [
      "In Taxes, download your record books up to the fourth quarter.",
      "In Renta Web, section D1 (economic activities in estimación directa), choose Import record books (XLSX): your income and expenses fill the boxes.",
      "Check the withholdings your clients made and the instalments of your Modelo 130: they reduce what you pay.",
      "Add the deductions NEVIO found in Possible savings, then check every box before you file. NEVIO files nothing.",
    ],
    books: "Download the record books",
    savings: "See possible savings",
    guide: "The full guide",
  },
  es: {
    title: "Cuando abra la campaña: preséntala en cuatro pasos",
    steps: [
      "En Impuestos, descarga tus libros registro hasta el cuarto trimestre.",
      "En Renta Web, apartado D1 (actividades económicas en estimación directa), elige Importar Libros Registro (XLSX): tus ingresos y gastos rellenan las casillas.",
      "Revisa las retenciones que te hicieron tus clientes y los pagos de tus modelos 130: rebajan lo que pagas.",
      "Añade las deducciones que NEVIO encontró en Posibles ahorros y revisa cada casilla antes de presentar. NEVIO no presenta nada.",
    ],
    books: "Descargar los libros registro",
    savings: "Ver posibles ahorros",
    guide: "La guía completa",
  },
};
