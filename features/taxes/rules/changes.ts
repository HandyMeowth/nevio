import type { RuleSource } from "@/features/taxes/rules/types";
import type { UiLocale } from "@/lib/i18n/locale";

export type RuleChange = {
  /** Stable key of the change. It is what an alert records as sent. */
  id: string;
  /** The day the change was published. */
  date: string;
  title: Record<UiLocale, string>;
  body: Record<UiLocale, string>;
  /** What NEVIO did with it, in plain words. */
  effect: Record<UiLocale, string>;
  source: RuleSource;
};

const decree: RuleSource = {
  title: "Medidas tributarias introducidas por el Real Decreto-ley 43/2026",
  publisher: "Agencia Tributaria",
  url: "https://sede.agenciatributaria.gob.es/Sede/todas-noticias/2026/noviembre/25/medidas-tributarias-introducidas-real-decreto-432026.html",
  consultedOn: "2026-12-03",
};

const pensionDecree: RuleSource = {
  title: "Pensiones 2027: subida y revalorización (Real Decreto-ley 46/2026, BOE de 16 de diciembre de 2026)",
  publisher: "La Moncloa",
  url: "https://www.lamoncloa.gob.es/serviciosdeprensa/notasprensa/inclusion/Paginas/2026/171226-revalorizacion-pensiones.aspx",
  consultedOn: "2026-12-21",
};

const calendar2027: RuleSource = {
  title: "Calendario del contribuyente 2027: hasta el 1 de febrero",
  publisher: "Agencia Tributaria",
  url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/calendario-contribuyente/calendario-contribuyente-2027/calendario-anual/febrero/hasta-1-febrero.html",
  consultedOn: "2026-12-21",
};

/**
 * What changed in the rules NEVIO uses, newest first. One entry per published change,
 * with its official source and what NEVIO did about it. Nothing is added here without a source.
 */
export function ruleChanges(): RuleChange[] {
  return [
    {
      id: "2026-12-16-mei-2027",
      date: "2026-12-16",
      title: {
        es: "El MEI, parte de la cotización a la Seguridad Social, pasa al 1,00 % en 2027",
        en: "The MEI, part of the Social Security contribution, becomes 1.00% in 2027",
      },
      body: {
        es: "El Real Decreto-ley 46/2026 sitúa la cotización por el Mecanismo de Equidad Intergeneracional (MEI) en el 1,00 %. En 2026 es del 0,90 %. El Congreso tiene que convalidar el decreto.",
        en: "Real Decreto-ley 46/2026 sets the contribution for the Intergenerational Equity Mechanism (MEI) at 1.00%. In 2026 it is 0.90%. Congress has to validate the decree.",
      },
      effect: {
        es: "En revisión: NEVIO todavía no lo aplica. Su estimación de la cuota sigue siendo solo para 2026.",
        en: "Under review: NEVIO does not apply it yet. Its contribution estimate is still for 2026 only.",
      },
      source: pensionDecree,
    },
    {
      id: "2026-12-16-pensions-2027",
      date: "2026-12-16",
      title: {
        es: "Las pensiones suben un 3,5 % en 2027 y la máxima llega a 3.481,00 EUR al mes",
        en: "Pensions rise 3.5% in 2027 and the maximum reaches 3,481.00 EUR a month",
      },
      body: {
        es: "El Real Decreto-ley 46/2026 revaloriza las pensiones un 3,5 % con carácter general desde el 1 de enero de 2027. El límite máximo será de 3.481,00 EUR al mes, 48.734,00 EUR al año. El Congreso tiene que convalidar el decreto.",
        en: "Real Decreto-ley 46/2026 raises pensions by 3.5% in general from 1 January 2027. The maximum will be 3,481.00 EUR a month, 48,734.00 EUR a year. Congress has to validate the decree.",
      },
      effect: {
        es: "En revisión: NEVIO todavía no lo aplica. Su estimación de la jubilación sigue usando la pensión máxima de 2026.",
        en: "Under review: NEVIO does not apply it yet. Its retirement estimate still uses the 2026 maximum pension.",
      },
      source: pensionDecree,
    },
    {
      id: "2026-12-16-calendar-2027",
      date: "2026-12-16",
      title: {
        es: "La Agencia Tributaria publica el calendario del contribuyente 2027",
        en: "The Agencia Tributaria publishes the 2027 taxpayer calendar",
      },
      body: {
        es: "Los modelos 130 y 303 del cuarto trimestre de 2026 y el resumen anual de IVA, el modelo 390, se presentan hasta el 1 de febrero de 2027.",
        en: "The Modelos 130 and 303 for the fourth quarter of 2026 and the annual VAT summary, the Modelo 390, are due by 1 February 2027.",
      },
      effect: {
        es: "Comprobado: NEVIO ya usa el 1 de febrero de 2027 para los modelos 130 y 303 del cuarto trimestre. Las demás fechas de 2027 están en revisión.",
        en: "Checked: NEVIO already uses 1 February 2027 for the fourth-quarter Modelos 130 and 303. The other 2027 dates are under review.",
      },
      source: calendar2027,
    },
    {
      id: "2026-11-25-verifactu",
      date: "2026-11-25",
      title: {
        es: "Los sistemas de facturación (Veri*Factu) se aplazan a octubre de 2028",
        en: "Billing systems (Veri*Factu) put back to October 2028",
      },
      body: {
        es: "El Real Decreto-ley 43/2026 traslada la fecha en que los programas de facturación deben estar adaptados: antes del 6 de octubre de 2028, en lugar de 2027.",
        en: "Real Decreto-ley 43/2026 moves the day billing software has to be adapted: before 6 October 2028, instead of 2027.",
      },
      effect: {
        es: "NEVIO ya encadena cada registro de facturación con su huella, con los campos y el orden de la especificación de la AEAT. Falta enviarlos a la AEAT y el código QR, que NEVIO añadirá antes de esa fecha.",
        en: "NEVIO already chains every invoicing record with its hash, in the fields and the order of the AEAT specification. What is missing is sending them to the AEAT and the QR code, which NEVIO will add before that date.",
      },
      source: decree,
    },
    {
      id: "2026-11-25-flat-expenses",
      date: "2026-11-25",
      title: {
        es: "Los gastos de difícil justificación suben del 5 % al 10 % en 2026",
        en: "Flat expenses rise from 5% to 10% in 2026",
      },
      body: {
        es: "En estimación directa simplificada, el porcentaje de gastos de difícil justificación pasa al 10 %, con un tope de 3.000 EUR al año. Se aplica ya al pago fraccionado del cuarto trimestre de 2026.",
        en: "In simplified direct estimation, the flat percentage for expenses that are hard to prove becomes 10%, capped at 3,000 EUR a year. It already counts for the fourth-quarter 2026 payment on account.",
      },
      effect: {
        es: "Aplicado. El Modelo 130 de NEVIO ya usa el 10 % cuando eliges estimación directa simplificada.",
        en: "Applied. The NEVIO Modelo 130 already uses 10% when you choose simplified direct estimation.",
      },
      source: decree,
    },
    {
      id: "2026-11-25-instalment-19",
      date: "2026-11-25",
      title: {
        es: "El pago fraccionado del IRPF baja al 19 % en 2027",
        en: "The income tax instalment drops to 19% in 2027",
      },
      body: {
        es: "A partir de 2027, el tipo del pago fraccionado baja del 20 % al 19 % para quien facturó menos de 250.000 EUR el año anterior.",
        en: "From 2027, the instalment rate drops from 20% to 19% for anyone whose turnover was under 250,000 EUR the year before.",
      },
      effect: {
        es: "Guardado como borrador. NEVIO no lo usa en ningún cálculo hasta que el Congreso convalide el decreto y empiece 2027.",
        en: "Stored as a draft. NEVIO uses it in no calculation until Congress validates the decree and 2027 begins.",
      },
      source: decree,
    },
    {
      id: "2026-11-25-yearly-vat",
      date: "2026-11-25",
      title: {
        es: "Una declaración anual de IVA para quien factura menos de 85.000 EUR",
        en: "A yearly VAT return for turnover under 85,000 EUR",
      },
      body: {
        es: "El decreto crea un régimen especial con declaración anual de IVA para pequeños empresarios y profesionales con un volumen de operaciones de hasta 85.000 EUR en el año anterior.",
        en: "The decree creates a special regime with a yearly VAT return for small businesses and professionals with a turnover of up to 85,000 EUR the year before.",
      },
      effect: {
        es: "Fuera del alcance de NEVIO por ahora: sus estimaciones de IVA son trimestrales, en régimen general.",
        en: "Out of NEVIO's scope for now: its VAT estimates are quarterly, in the general regime.",
      },
      source: decree,
    },
  ];
}
