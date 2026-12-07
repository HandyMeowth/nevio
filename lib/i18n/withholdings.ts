import type { UiLocale } from "@/lib/i18n/locale";

export const withholdingsText: Record<UiLocale, {
  section: string;
  title: (quarter: number) => string;
  intro: string;
  rentTitle: string;
  rent: (payments: number, base: string, withheld: string) => string;
  rentNone: string;
  proTitle: string;
  pro: (payments: number, paid: string) => string;
  proNone: string;
  notes: string[];
}> = {
  es: {
    section: "Retenciones que ingresas tú (Modelos 115 y 111)",
    title: (quarter) => `Retenciones del ${quarter}.º trimestre`,
    intro: "Si alquilas un local o pagas a profesionales para tu actividad, a veces eres tú quien retiene el IRPF y lo ingresa a Hacienda. Se presentan del 1 al 20 del mes siguiente al trimestre, también en enero.",
    rentTitle: "Modelo 115: alquiler de tu local",
    rent: (payments, base, withheld) => `${payments} ${payments === 1 ? "pago" : "pagos"} de alquiler de actividad este trimestre, ${base} sin IVA. Si el arrendador no está exento, retienes el 19 %: ${withheld} a ingresar con el Modelo 115.`,
    rentNone: "No hay pagos de alquiler de actividad este trimestre: no hay Modelo 115.",
    proTitle: "Modelo 111: pagos a profesionales",
    pro: (payments, paid) => `${payments} ${payments === 1 ? "pago" : "pagos"} a servicios profesionales este trimestre (${paid}). Si la factura es de un profesional autónomo con retención (15 %, o 7 % los primeros años), esa retención la ingresas tú con el Modelo 111. Si es de una sociedad, no hay retención.`,
    proNone: "No hay pagos a servicios profesionales este trimestre.",
    notes: [
      "NEVIO calcula sobre el importe pagado sin IVA, como si no hubieras retenido nada. Si la factura ya descontaba la retención, la base es otra: usa la de la factura.",
      "Con el 115 del cuarto trimestre se presenta el resumen anual, el Modelo 180; con el 111, el Modelo 190.",
      "No hay retención si el arrendador te da un certificado de exención.",
    ],
  },
  en: {
    section: "Withholding you pay in (Modelos 115 and 111)",
    title: (quarter) => `Quarter ${quarter} withholding`,
    intro: "If you rent premises or pay professionals for your activity, you are sometimes the one who withholds income tax and pays it to the tax agency. They are filed from the 1st to the 20th of the month after the quarter, January included.",
    rentTitle: "Modelo 115: rent of your premises",
    rent: (payments, base, withheld) => `${payments} business rent ${payments === 1 ? "payment" : "payments"} this quarter, ${base} before VAT. Unless the landlord is exempt, you withhold 19%: ${withheld} to pay in with Modelo 115.`,
    rentNone: "No business rent paid this quarter: no Modelo 115.",
    proTitle: "Modelo 111: payments to professionals",
    pro: (payments, paid) => `${payments} ${payments === 1 ? "payment" : "payments"} for professional services this quarter (${paid}). If the invoice is from a self-employed professional who applies withholding (15%, or 7% in their first years), you pay that withholding in with Modelo 111. A company's invoice carries none.`,
    proNone: "No payments for professional services this quarter.",
    notes: [
      "NEVIO works from the amount paid before VAT, as if you had withheld nothing. If the invoice already took the withholding off, the base differs: use the invoice's.",
      "The fourth-quarter 115 comes with the yearly summary, Modelo 180; the 111 with Modelo 190.",
      "There is no withholding when the landlord gives you an exemption certificate.",
    ],
  },
};
