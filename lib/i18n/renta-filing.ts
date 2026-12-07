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

/** For people who are employees and self-employed at the same time. */
export const multiActivityText: Record<UiLocale, { title: string; points: readonly string[]; socialSecurity: string; guide: string }> = {
  en: {
    title: "Employee and self-employed at the same time",
    points: [
      "Your employer sets your withholding as if your salary were your only income. What you earn as self-employed is taxed on top, at your highest rate, so the return often ends with tax to pay.",
      "Above 6,500 EUR of activity income you also lose the reduction for employment income.",
      "To avoid a large payment in June, you can ask your employer in writing for a higher withholding rate (art. 88.5 of the IRPF Regulation), or set the difference aside each month.",
    ],
    socialSecurity: "Social Security: you may get back part of what you paid twice",
    guide: "Guide: employee and self-employed",
  },
  es: {
    title: "Asalariado y autónomo a la vez",
    points: [
      "Tu empresa calcula tu retención como si la nómina fuera tu único ingreso. Lo que ganas como autónomo tributa encima, a tu tipo más alto, así que la Renta suele salir a pagar.",
      "Si tu actividad supera 6.500 €, además pierdes la reducción por rendimientos del trabajo.",
      "Para evitar un pago fuerte en junio, puedes pedir por escrito a tu empresa un tipo de retención más alto (art. 88.5 del Reglamento del IRPF), o apartar la diferencia cada mes.",
    ],
    socialSecurity: "Seguridad Social: puedes recuperar parte de lo cotizado dos veces",
    guide: "Guía: asalariado y autónomo",
  },
};
