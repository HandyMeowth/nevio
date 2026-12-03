import { deadlinesForYear, filingSourceNotes } from "@/features/taxes/calendar";
import { annualReturn2026 } from "@/features/taxes/rules/es/annual-return";
import { professionalWithholding2026, vatRates2026 } from "@/features/taxes/rules/es/invoice-rates";
import { retaMultiActivityRefund2026 } from "@/features/taxes/rules/es/reta-multi-activity-refund";
import { retaReducedContribution2026 } from "@/features/taxes/rules/es/reta-reduced-contribution";
import { vatDeductionChecks2026 } from "@/features/taxes/rules/es/vat-deduction-checks";
import type { RuleSource } from "@/features/taxes/rules/types";
import { formatDate, formatMoney } from "@/lib/i18n/format";

export type Guide = {
  slug: string;
  title: string;
  description: string;
  /** The day the rules behind the guide were last checked. */
  checkedOn: string;
  intro: string;
  sections: readonly { heading: string; paragraphs: readonly string[] }[];
  /** What the guide leaves out, said plainly. */
  limits: readonly string[];
  sources: readonly RuleSource[];
  tool: { href: string; label: string };
};

const euros = (minor: number) => formatMoney(minor, "EUR", "es");
const day = (iso: string) => formatDate(iso, "es");

/**
 * The public guides. They are written in Spanish, the language of the reader, and every
 * figure is read from a rule of the registry, so a guide cannot drift from the estimates.
 */
export function guides(): Guide[] {
  const refund = retaMultiActivityRefund2026;
  const reduced = retaReducedContribution2026;
  const yearly = annualReturn2026;
  const checks = vatDeductionChecks2026;
  const withholding = professionalWithholding2026;
  const rates = vatRates2026;

  // One line per quarter and closing day, naming every model due that day.
  const deadlines = deadlinesForYear(2026);
  const byQuarter = new Map<string, { models: string[]; quarter: number; opensOn: string; dueOn: string; shifted: boolean }>();
  for (const deadline of deadlines) {
    const key = `${deadline.period.quarter}|${deadline.opensOn}|${deadline.dueOn}`;
    const entry = byQuarter.get(key) ?? { models: [], quarter: deadline.period.quarter, opensOn: deadline.opensOn, dueOn: deadline.dueOn, shifted: deadline.shiftedToNextWorkingDay };
    entry.models.push(deadline.model);
    byQuarter.set(key, entry);
  }
  const deadlineLines = [...byQuarter.values()]
    .sort((left, right) => left.quarter - right.quarter || left.dueOn.localeCompare(right.dueOn))
    .map(
      (entry) =>
        `${entry.quarter}.º trimestre (Modelo ${entry.models.sort().join(" y ")}): del ${day(entry.opensOn)} al ${day(entry.dueOn)}${entry.shifted ? ", porque el último día del plazo cae en fin de semana" : ""}.`,
    );
  const deadlineSources: RuleSource[] = [];
  for (const note of filingSourceNotes()) {
    for (const source of note.sources) {
      if (!deadlineSources.some((item) => item.url === source.url)) {
        deadlineSources.push(source);
      }
    }
  }
  const withheld = withholding.value.allowedPercents.filter((percent) => percent > 0).sort((left, right) => right - left);

  return [
    {
      slug: "pluriactividad-autonomo-y-asalariado",
      title: "Autónomo y asalariado a la vez: cuota, reintegro y Renta en 2026",
      description: "Qué pagas si trabajas por cuenta ajena y eres autónomo a la vez en 2026, cuándo te devuelve dinero la Seguridad Social y qué pasa con la Renta. Con fuentes oficiales.",
      checkedOn: refund.version,
      intro: "Si tienes una nómina y además facturas como autónomo, cotizas dos veces: en el régimen de tu empleo y en el de autónomos. Esta guía resume lo que eso supone en 2026, con la fuente oficial de cada dato.",
      sections: [
        {
          heading: "La cuota de autónomos se paga igual",
          paragraphs: [
            "Tu cuota de autónomo depende del rendimiento neto de tu actividad, no de tu nómina. Eliges una base dentro del tramo que te corresponde y la Seguridad Social regulariza el importe al final del año.",
          ],
        },
        {
          heading: "El reintegro por exceso de cotización",
          paragraphs: [
            `En 2026 tienes derecho a un reintegro si tus cotizaciones por contingencias comunes del año superan ${euros(refund.value.thresholdMinor)}. Se cuentan las de autónomo y las de tu empleo, incluida la parte que paga la empresa.`,
            `El reintegro es el ${refund.value.refundPercent} % del exceso sobre esa cifra, con un tope: el ${refund.value.capPercentOfRetaContributions} % de lo que hayas ingresado como autónomo por contingencias comunes.`,
            `La Seguridad Social lo abona en un plazo máximo de ${refund.value.paidWithinMonths} meses desde la regularización anual, o más tarde si necesita datos tuyos.`,
          ],
        },
        {
          heading: "La Renta: obligación de declarar",
          paragraphs: [
            "Si has estado de alta como autónomo en algún momento del año, tienes que presentar la declaración de la Renta, sea cual sea tu rendimiento. Los límites de ingresos que eximen a algunos asalariados no se aplican a tu caso.",
          ],
        },
      ],
      limits: [
        "NEVIO no calcula tu reintegro: no conoce las cotizaciones de tu empleo.",
        "Esta guía cubre 2026. Las cifras de 2027 no están publicadas.",
        "No es asesoramiento fiscal ni laboral.",
      ],
      sources: [...refund.sources, ...yearly.sources],
      tool: { href: "/calculadoras/cuota-autonomos", label: "Calcular mi cuota de autónomos 2026" },
    },
    {
      slug: "cuota-reducida-nuevos-autonomos",
      title: "Cuota reducida para nuevos autónomos en 2026",
      description: "Cuánto es la cuota reducida de los nuevos autónomos en 2026, cuántos meses dura y cuándo se alarga. Con la fuente de la Seguridad Social.",
      checkedOn: reduced.version,
      intro: "Quien se da de alta como autónomo por primera vez puede pagar una cuota reducida durante un tiempo, en lugar de la cuota que le correspondería por sus rendimientos.",
      sections: [
        {
          heading: "Importe y duración",
          paragraphs: [
            `La cuota reducida es de ${euros(reduced.value.monthlyMinor)} al mes durante los ${reduced.value.months} primeros meses de alta.`,
            `Se aplica durante ${reduced.value.monthsWhenBelowMinimumWage} meses en total si tus rendimientos netos anuales son inferiores al salario mínimo interprofesional (SMI).`,
          ],
        },
        {
          heading: "Qué pasa después",
          paragraphs: [
            "Cuando termina, pagas la cuota ordinaria: eliges una base dentro del tramo de tu rendimiento neto. Puedes ver ya qué horquilla te correspondería con la calculadora.",
          ],
        },
      ],
      limits: [
        "NEVIO no comprueba si tienes derecho a la cuota reducida ni cómo se solicita: consúltalo con la Seguridad Social.",
        "No se cubren otros importes que puedan sumarse a la cuota reducida, ni los periodos más largos para personas con discapacidad y víctimas de violencia de género o de terrorismo.",
        "Esta guía cubre 2026.",
      ],
      sources: reduced.sources,
      tool: { href: "/calculadoras/cuota-autonomos", label: "Ver mi cuota ordinaria de 2026" },
    },
    {
      slug: "declaracion-renta-autonomos-obligacion",
      title: "¿Tiene que presentar la Renta un autónomo? Sí, siempre",
      description: "Desde 2023 todos los autónomos deben presentar la declaración de la Renta, ganen lo que ganen. Modelo, últimas fechas publicadas y qué cifras preparar.",
      checkedOn: yearly.version,
      intro: "Muchos autónomos con pocos ingresos creen que no tienen que declarar. Desde 2023 la regla es la misma para todos.",
      sections: [
        {
          heading: "La obligación",
          paragraphs: [
            "Desde 2023, quien haya estado de alta como autónomo en algún momento del año debe presentar la declaración de la Renta, sea cual sea la cuantía de sus rendimientos.",
          ],
        },
        {
          heading: "Modelo y fechas",
          paragraphs: [
            `La declaración se presenta con el modelo ${yearly.value.form}. La Renta ${yearly.value.lastCampaign.fiscalYear} se presentó del ${day(yearly.value.lastCampaign.from)} al ${day(yearly.value.lastCampaign.to)}.`,
            "Las fechas de la Renta 2026, que se presenta en 2027, aún no están publicadas.",
          ],
        },
        {
          heading: "Qué conviene tener preparado",
          paragraphs: [
            "Los ingresos de tu actividad sin IVA, tus gastos sin IVA, el IRPF que te han retenido tus clientes y los pagos del Modelo 130 que hayas hecho durante el año. Comprueba cada cifra con los datos fiscales que te muestra la Agencia Tributaria.",
          ],
        },
      ],
      limits: [
        "NEVIO suma las cifras de tu actividad, pero no calcula el impuesto de la declaración anual.",
        "No conoce tus otras rentas, tu situación familiar ni tus deducciones.",
        "No es asesoramiento fiscal.",
      ],
      sources: yearly.sources,
      tool: { href: "/calculadoras/modelo-130", label: "Calcular mi Modelo 130 del cuarto trimestre" },
    },
    {
      slug: "plazos-modelo-130-303-2026",
      title: "Plazos del Modelo 130 y del Modelo 303 en 2026",
      description: "Las fechas para presentar el Modelo 130 y el Modelo 303 de cada trimestre de 2026, con el último día de cada plazo y un fichero para tu calendario.",
      checkedOn: deadlines[0]?.ruleVersion ?? refund.version,
      intro: "Las declaraciones trimestrales de IVA e IRPF se presentan después de cada trimestre. Estas son las fechas de 2026.",
      sections: [
        { heading: "Las fechas, trimestre a trimestre", paragraphs: deadlineLines },
        {
          heading: "Si el último día cae en fin de semana",
          paragraphs: ["Cuando el último día del plazo es sábado o domingo, el plazo termina el siguiente día hábil. Las fechas de arriba ya lo tienen en cuenta."],
        },
      ],
      limits: [
        "Son los plazos generales de presentación. El plazo para domiciliar el pago es distinto y esta guía no lo cubre: compruébalo en el calendario de la Agencia Tributaria.",
        "No se tienen en cuenta los festivos locales ni autonómicos.",
        "Esta guía cubre 2026.",
      ],
      sources: deadlineSources,
      tool: { href: "/calendario-fiscal.ics", label: "Añadir los plazos a mi calendario" },
    },
    {
      slug: "iva-deducible-autonomos-limites",
      title: "IVA deducible para autónomos: tres límites que conviene revisar",
      description: "No todo el IVA que pagas es deducible. Tres límites frecuentes en 2026: la factura completa, el coche de uso mixto y los regalos a clientes. Con la fuente de la Agencia Tributaria.",
      checkedOn: checks.version,
      intro: "En el Modelo 303 restas el IVA que has pagado en tus gastos del IVA que has cobrado. Pero ese IVA solo se resta si cumple ciertas condiciones.",
      sections: [
        {
          heading: "1. Necesitas la factura completa",
          paragraphs: ["El IVA soportado solo se deduce si tienes la factura completa a tu nombre."],
        },
        {
          heading: "2. El coche de uso mixto",
          paragraphs: [`Un turismo que usas en la actividad y también en privado se presume afecto a la actividad al ${checks.value.mixedUseCarPresumedPercent} %. En ese caso solo se deduce esa parte del IVA.`],
        },
        {
          heading: "3. Los regalos a clientes",
          paragraphs: ["El IVA de los bienes que regalas a clientes como atención no es deducible."],
        },
      ],
      limits: [
        "La ley del IVA tiene otros límites que esta guía no cubre.",
        "NEVIO trata como deducible todo el IVA de los gastos de tu actividad y te señala dónde puede ser demasiado. No cambia ninguna cifra por ti.",
        "No es asesoramiento fiscal.",
      ],
      sources: checks.sources,
      tool: { href: "/calculadoras/modelo-303", label: "Calcular mi Modelo 303" },
    },
    {
      slug: "retencion-irpf-facturas-autonomos",
      title: `Retención de IRPF en las facturas de un profesional: ${withheld.join(" % o ")} %`,
      description: "Qué retención de IRPF lleva la factura de un profesional autónomo en 2026, cuándo se aplica el tipo reducido y cómo se resta en el Modelo 130.",
      checkedOn: withholding.version,
      intro: "Cuando un profesional factura a una empresa o a otro autónomo, el cliente retiene una parte de la factura y la ingresa en Hacienda a cuenta del IRPF del profesional.",
      sections: [
        {
          heading: "Los porcentajes en 2026",
          paragraphs: [
            "En las actividades profesionales la retención general es del 15 %.",
            "Es del 7 % en el año en que empiezas la actividad y en los dos años siguientes.",
          ],
        },
        {
          heading: "Qué pasa con lo retenido",
          paragraphs: [
            "Lo que te retienen tus clientes ya está pagado a cuenta de tu IRPF. Por eso se resta en el Modelo 130 del trimestre y, al final, en la declaración de la Renta.",
          ],
        },
      ],
      limits: [
        "NEVIO no decide qué porcentaje te corresponde: usa el que aparece en tu factura.",
        "No se cubren otros porcentajes de retención ni las actividades que no son profesionales.",
        "Esta guía cubre 2026.",
      ],
      sources: withholding.sources,
      tool: { href: "/calculadoras/cuanto-apartar", label: "Calcular cuánto apartar este trimestre" },
    },
    {
      slug: "tipos-de-iva-2026",
      title: `Tipos de IVA en 2026: ${rates.value.rate_21} %, ${rates.value.rate_10} % y ${rates.value.rate_4} %`,
      description: "Los tipos de IVA vigentes en España en 2026 y la diferencia entre una operación sin IVA y el tipo cero. Con la fuente de la Agencia Tributaria.",
      checkedOn: rates.version,
      intro: "En tus facturas aplicas el tipo de IVA que corresponde a lo que vendes. Estos son los tipos de 2026.",
      sections: [
        {
          heading: "Los tres tipos",
          paragraphs: [`El tipo general es el ${rates.value.rate_21} %. El tipo reducido es el ${rates.value.rate_10} % y el superreducido, el ${rates.value.rate_4} %.`],
        },
        {
          heading: "Facturas sin IVA",
          paragraphs: ["Una factura sin IVA corresponde a una operación exenta o a una operación que no está sujeta al IVA español. No es lo mismo que el tipo del 0 %."],
        },
      ],
      limits: [
        "NEVIO no decide qué tipo se aplica a un bien o a un servicio: usas el de tu factura.",
        "No se cubren los tipos temporales de la energía de 2026 ni el recargo de equivalencia.",
        "Esta guía cubre 2026.",
      ],
      sources: rates.sources,
      tool: { href: "/calculadoras/modelo-303", label: "Calcular mi Modelo 303" },
    },
  ];
}

/**
 * How to file Modelo 303 with the file NEVIO produces. NOT PUBLISHED: it is not in `guides()`,
 * has no page and is in no sitemap. The steps are those of the tax agency's own help page.
 * Nobody has yet imported a NEVIO file on the Sede from start to finish. Publish it only after
 * that test: move it into the list above and add its path to `indexedPaths` in `lib/site.ts`.
 */
export const importGuideDraft: Guide = {
  slug: "presentar-modelo-303-con-fichero",
  title: "Cómo presentar el Modelo 303 con el fichero de NEVIO",
  description: "Paso a paso: descarga el fichero del Modelo 303 en NEVIO, impórtalo en la Sede de la Agencia Tributaria, valídalo y preséntalo tú mismo.",
  checkedOn: "2026-12-03",
  intro: "NEVIO prepara el fichero de tu Modelo 303 en el formato oficial. Tú lo importas en la Sede de la Agencia Tributaria, lo revisas y lo presentas con tu certificado o con Cl@ve. NEVIO no presenta nada por ti.",
  sections: [
    {
      heading: "Antes de empezar",
      paragraphs: [
        "Necesitas un certificado electrónico, el DNI electrónico o Cl@ve.",
        "En NEVIO, abre Impuestos, elige el trimestre del Modelo 303 y descarga el fichero para la AEAT. Revisa antes las casillas en pantalla.",
      ],
    },
    {
      heading: "En la Sede de la Agencia Tributaria",
      paragraphs: [
        "1. Entra en \"Modelo 303. Ejercicio 2026. Presentación y servicio de ayuda Pre303\" e identifícate.",
        "2. Escribe tu NIF y tu nombre, elige el ejercicio y el periodo y pulsa \"Confirmar\".",
        "3. Revisa tus datos censales y pulsa \"Continuar con la presentación del modelo 303\".",
        "4. Pulsa \"Importar\" y elige el fichero que has descargado de NEVIO.",
        "5. Pulsa \"Validar declaración\". Los avisos no impiden presentar. Los errores hay que corregirlos antes de seguir.",
        "6. Elige el tipo de declaración: a ingresar, con domiciliación, a compensar o a devolver, según tu resultado. Si domicilias el pago, escribe tu IBAN. Si pagas en el momento, obtén el NRC con \"Realizar pago (NRC)\".",
        "7. Pulsa \"Presentar declaración\", marca \"Conforme\" y pulsa \"Firmar y enviar\".",
      ],
    },
    {
      heading: "Guarda el justificante",
      paragraphs: [
        "La Sede te muestra un PDF con el número de justificante, el Código Seguro de Verificación, la fecha y la hora, y la copia completa de la declaración. Guárdalo.",
      ],
    },
  ],
  limits: [
    "Presentas tú. Comprueba cada casilla en el formulario de la Agencia Tributaria antes de firmar: una declaración presentada no se puede anular.",
    "NEVIO no elige la forma de pago ni conoce tu IBAN.",
    "Los nombres de los botones son los de la ayuda de la Agencia Tributaria en la fecha indicada y pueden cambiar.",
  ],
  sources: [
    {
      title: "Modelo 303, ayuda técnica: presentación electrónica mediante formulario web",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/consultas-informaticas/presentacion-declaraciones-ayuda-tecnica/modelo-303.html",
      consultedOn: "2026-12-03",
    },
  ],
  tool: { href: "/calculadoras/modelo-303", label: "Calcular mi Modelo 303" },
};

export function guideBySlug(slug: string): Guide | null {
  return guides().find((guide) => guide.slug === slug) ?? null;
}
