import { importGuidePublished } from "@/features/guides/import-guide-flag";
import { howToRegisterAsAutonomoInSpain } from "@/features/guides/articles/how-to-register-as-autonomo-in-spain";
import { deadlinesForYear, filingSourceNotes } from "@/features/taxes/calendar";
import { annualReturn2026 } from "@/features/taxes/rules/es/annual-return";
import { professionalWithholding2026, vatRates2026 } from "@/features/taxes/rules/es/invoice-rates";
import { retaMultiActivityRefund2026 } from "@/features/taxes/rules/es/reta-multi-activity-refund";
import { retaReducedContribution2026 } from "@/features/taxes/rules/es/reta-reduced-contribution";
import { vatDeductionChecks2026 } from "@/features/taxes/rules/es/vat-deduction-checks";
import { employmentDeduction2026, filingObligation2026 } from "@/features/taxes/rules/es/salaried-return";
import type { RuleSource } from "@/features/taxes/rules/types";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";

export type Guide = {
  slug: string;
  title: string;
  description: string;
  /** The day the rules behind the guide were last checked. */
  checkedOn: string;
  intro: string;
  sections: readonly {
    heading: string;
    paragraphs: readonly string[];
    /** A count per label, drawn as horizontal bars under the paragraphs. Used by studies. */
    bars?: readonly { label: string; value: number }[];
    /** One guide that goes further on this section. */
    link?: { href: string; label: string };
  }[];
  /** What the guide leaves out, said plainly. */
  limits: readonly string[];
  sources: readonly RuleSource[];
  tool: { href: string; label: string };
};

/**
 * The public guides, in both languages. Every figure is read from a rule of the registry,
 * so a guide cannot drift from the estimates. The URLs are the same in both languages.
 */
export function guides(locale: UiLocale): Guide[] {
  const es = locale === "es";
  const euros = (minor: number) => formatMoney(minor, "EUR", locale);
  const day = (iso: string) => formatDate(iso, locale);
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
    const entry = byQuarter.get(key) ?? {
      models: [],
      quarter: deadline.period.quarter,
      opensOn: deadline.opensOn,
      dueOn: deadline.dueOn,
      shifted: deadline.shiftedToNextWorkingDay,
    };
    entry.models.push(deadline.model);
    byQuarter.set(key, entry);
  }
  const deadlineLines = [...byQuarter.values()]
    .sort((left, right) => left.quarter - right.quarter || left.dueOn.localeCompare(right.dueOn))
    .map((entry) => {
      const models = entry.models.sort().join(es ? " y " : " and ");
      const weekend = entry.shifted
        ? es
          ? ", porque el último día del plazo cae en fin de semana"
          : ", because the last day of the window falls on a weekend"
        : "";
      return es
        ? `${entry.quarter}.º trimestre (Modelo ${models}): del ${day(entry.opensOn)} al ${day(entry.dueOn)}${weekend}.`
        : `Quarter ${entry.quarter} (Modelo ${models}): from ${day(entry.opensOn)} to ${day(entry.dueOn)}${weekend}.`;
    });
  const deadlineSources: RuleSource[] = [];
  for (const note of filingSourceNotes()) {
    for (const source of note.sources) {
      if (!deadlineSources.some((item) => item.url === source.url)) {
        deadlineSources.push(source);
      }
    }
  }
  const withheld = withholding.value.allowedPercents.filter((percent) => percent > 0).sort((left, right) => right - left);

  const all: Guide[] = [
    {
      slug: "pluriactividad-autonomo-y-asalariado",
      checkedOn: refund.version,
      title: es
        ? "Autónomo y asalariado a la vez: cuota, reintegro y Renta en 2026"
        : "Self-employed and employed at once in Spain: contributions, refund and tax return in 2026",
      description: es
        ? "Qué pagas si tienes nómina y eres autónomo a la vez en 2026, cuándo te devuelve dinero la Seguridad Social y qué pasa con la Renta."
        : "What you pay with a job and self-employment at once in 2026, when the Seguridad Social refunds you, and what happens with the tax return.",
      intro: es
        ? "Si tienes una nómina y además facturas como autónomo, cotizas dos veces: en el régimen de tu empleo y en el de autónomos. Esta guía resume lo que eso supone en 2026, con la fuente oficial de cada dato."
        : "If you have a payslip and also invoice as a self-employed person, you contribute twice: in the scheme of your job and in the self-employed scheme. This guide sums up what that means in 2026, with the official source of each figure.",
      sections: [
        {
          heading: es ? "La cuota de autónomos se paga igual" : "The self-employed contribution does not change",
          paragraphs: [
            es
              ? "Tu cuota de autónomo depende del rendimiento neto de tu actividad, no de tu nómina. Eliges una base dentro del tramo que te corresponde y la Seguridad Social regulariza el importe al final del año."
              : "Your contribution depends on the net income of your activity, not on your salary. You choose a base inside your bracket and the Seguridad Social settles the real amount at the end of the year.",
          ],
        },
        {
          heading: es ? "El reintegro por exceso de cotización" : "The refund for contributing twice",
          paragraphs: [
            es
              ? `En 2026 tienes derecho a un reintegro si tus cotizaciones por contingencias comunes del año superan ${euros(refund.value.thresholdMinor)}. Se cuentan las de autónomo y las de tu empleo, incluida la parte que paga la empresa.`
              : `In 2026 you are entitled to a refund if your yearly contributions for common contingencies exceed ${euros(refund.value.thresholdMinor)}. Both the self-employed ones and those of your job count, including the share your employer pays.`,
            es
              ? `El reintegro es el ${refund.value.refundPercent} % del exceso sobre esa cifra, con un tope: el ${refund.value.capPercentOfRetaContributions} % de lo que hayas ingresado como autónomo por contingencias comunes.`
              : `The refund is ${refund.value.refundPercent}% of the excess over that figure, capped at ${refund.value.capPercentOfRetaContributions}% of what you paid as a self-employed person for common contingencies.`,
            es
              ? `La Seguridad Social lo abona en un plazo máximo de ${refund.value.paidWithinMonths} meses desde la regularización anual, o más tarde si necesita datos tuyos.`
              : `The Seguridad Social pays it within ${refund.value.paidWithinMonths} months of the yearly settlement, or later when it needs data from you.`,
          ],
        },
        {
          heading: es ? "La Renta: obligación de declarar" : "The yearly return: you have to file",
          paragraphs: [
            es
              ? "Si has estado de alta como autónomo en algún momento del año, tienes que presentar la declaración de la Renta, sea cual sea tu rendimiento. Los límites de ingresos que eximen a algunos asalariados no se aplican a tu caso."
              : "If you were registered as self-employed at any time in the year, you must file the yearly income tax return, whatever your income. The income limits that exempt some employees do not apply to you.",
          ],
        },
      ],
      limits: es
        ? [
            "NEVIO no calcula tu reintegro: no conoce las cotizaciones de tu empleo.",
            "Esta guía cubre 2026. Las cifras de 2027 no están publicadas.",
            "No es asesoramiento fiscal ni laboral.",
          ]
        : [
            "NEVIO does not compute your refund: it does not know the contributions of your job.",
            "This guide covers 2026. The 2027 figures are not published yet.",
            "This is not tax or employment advice.",
          ],
      sources: [...refund.sources, ...yearly.sources],
      tool: {
        href: "/calculadoras/cuota-autonomos",
        label: es ? "Calcular mi cuota de autónomos 2026" : "Estimate my 2026 contribution",
      },
    },
    {
      slug: "cuota-reducida-nuevos-autonomos",
      checkedOn: reduced.version,
      title: es ? "Cuota reducida para nuevos autónomos en 2026" : "The reduced contribution for new self-employed people in 2026",
      description: es
        ? "Cuánto es la cuota reducida de los nuevos autónomos en 2026, cuántos meses dura y cuándo se alarga. Con la fuente de la Seguridad Social."
        : "How much the reduced contribution is for new self-employed people in 2026, how many months it lasts and when it is extended. With the Seguridad Social source.",
      intro: es
        ? "Quien se da de alta como autónomo por primera vez puede pagar una cuota reducida durante un tiempo, en lugar de la cuota que le correspondería por sus rendimientos."
        : "Someone registering as self-employed for the first time can pay a reduced contribution for a while, instead of the one their income would call for.",
      sections: [
        {
          heading: es ? "Importe y duración" : "Amount and duration",
          paragraphs: [
            es
              ? `La cuota reducida es de ${euros(reduced.value.monthlyMinor)} al mes durante los ${reduced.value.months} primeros meses de alta.`
              : `The reduced contribution is ${euros(reduced.value.monthlyMinor)} a month for the first ${reduced.value.months} months of registration.`,
            es
              ? `Se aplica durante ${reduced.value.monthsWhenBelowMinimumWage} meses en total si tus rendimientos netos anuales son inferiores al salario mínimo interprofesional (SMI).`
              : `It applies for ${reduced.value.monthsWhenBelowMinimumWage} months in total when your yearly net income is below the minimum wage (SMI).`,
          ],
        },
        {
          heading: es ? "Qué pasa después" : "What happens next",
          paragraphs: [
            es
              ? "Cuando termina, pagas la cuota ordinaria: eliges una base dentro del tramo de tu rendimiento neto. Puedes ver ya qué horquilla te correspondería con la calculadora."
              : "When it ends you pay the ordinary contribution: you choose a base inside the bracket of your net income. The calculator already shows you which range that would be.",
          ],
        },
      ],
      limits: es
        ? [
            "NEVIO no comprueba si tienes derecho a la cuota reducida ni cómo se solicita: consúltalo con la Seguridad Social.",
            "No se cubren otros importes que puedan sumarse a la cuota reducida, ni los periodos más largos para personas con discapacidad y víctimas de violencia de género o de terrorismo.",
            "Esta guía cubre 2026.",
          ]
        : [
            "NEVIO does not check whether you are entitled to it or how to ask for it: ask the Seguridad Social.",
            "Other amounts that may be added to the reduced contribution are not covered, nor the longer periods for people with a disability and for victims of gender violence or terrorism.",
            "This guide covers 2026.",
          ],
      sources: reduced.sources,
      tool: {
        href: "/calculadoras/cuota-autonomos",
        label: es ? "Ver mi cuota ordinaria de 2026" : "See my ordinary 2026 contribution",
      },
    },
    {
      slug: "declaracion-renta-autonomos-obligacion",
      checkedOn: yearly.version,
      title: es
        ? "¿Tiene que presentar la Renta un autónomo? Sí, siempre"
        : "Does a self-employed person in Spain have to file the yearly return? Always",
      description: es
        ? "Desde 2023 todos los autónomos deben presentar la declaración de la Renta, ganen lo que ganen. Modelo, últimas fechas publicadas y qué cifras preparar."
        : "Since 2023 every self-employed person in Spain must file the yearly income tax return, whatever they earn. The form, the last published dates and the figures to prepare.",
      intro: es
        ? "Muchos autónomos con pocos ingresos creen que no tienen que declarar. Desde 2023 la regla es la misma para todos."
        : "Many self-employed people with little income believe they do not have to file. Since 2023 the rule is the same for everyone.",
      sections: [
        {
          heading: es ? "La obligación" : "The obligation",
          paragraphs: [
            es
              ? "Desde 2023, quien haya estado de alta como autónomo en algún momento del año debe presentar la declaración de la Renta, sea cual sea la cuantía de sus rendimientos."
              : "Since 2023, anyone registered as self-employed at any time in the year must file the yearly income tax return, whatever the amount of their income.",
          ],
        },
        {
          heading: es ? "Modelo y fechas" : "Form and dates",
          paragraphs: [
            es
              ? `La declaración se presenta con el modelo ${yearly.value.form}. La Renta ${yearly.value.lastCampaign.fiscalYear} se presentó del ${day(yearly.value.lastCampaign.from)} al ${day(yearly.value.lastCampaign.to)}.`
              : `The return is filed with form ${yearly.value.form}. The ${yearly.value.lastCampaign.fiscalYear} return was filed from ${day(yearly.value.lastCampaign.from)} to ${day(yearly.value.lastCampaign.to)}.`,
            es
              ? "Las fechas de la Renta 2026, que se presenta en 2027, aún no están publicadas."
              : "The dates of the 2026 return, filed in 2027, are not published yet.",
          ],
        },
        {
          heading: es ? "Qué conviene tener preparado" : "What to have ready",
          paragraphs: [
            es
              ? "Los ingresos de tu actividad sin IVA, tus gastos sin IVA, el IRPF que te han retenido tus clientes y los pagos del Modelo 130 que hayas hecho durante el año. Comprueba cada cifra con los datos fiscales que te muestra la Agencia Tributaria."
              : "The income of your activity without VAT, your expenses without VAT, the income tax your clients withheld and the Modelo 130 payments you made during the year. Check every figure against the tax data the tax agency shows you.",
          ],
        },
      ],
      limits: es
        ? [
            "NEVIO estima tu Renta con las cifras que le das: revisa siempre el borrador de la Agencia Tributaria.",
            "Solo tiene en cuenta las rentas y deducciones que introduces.",
            "No es asesoramiento fiscal.",
          ]
        : [
            "NEVIO estimates your Renta from the figures you give it: always check the tax agency's draft.",
            "It counts only the income and credits you enter.",
            "This is not tax advice.",
          ],
      sources: yearly.sources,
      tool: {
        href: "/calculadoras/modelo-130",
        label: es ? "Calcular mi Modelo 130 del cuarto trimestre" : "Estimate my fourth-quarter Modelo 130",
      },
    },
    {
      slug: "plazos-modelo-130-303-2026",
      checkedOn: deadlines[0]?.ruleVersion ?? refund.version,
      title: es ? "Plazos del Modelo 130 y del Modelo 303 en 2026" : "Filing dates for Modelo 130 and Modelo 303 in 2026",
      description: es
        ? "Las fechas para presentar el Modelo 130 y el Modelo 303 de cada trimestre de 2026, con el último día de cada plazo y un fichero para tu calendario."
        : "The dates to file Modelo 130 and Modelo 303 for each quarter of 2026, with the last day of each window and a file for your calendar.",
      intro: es
        ? "Las declaraciones trimestrales de IVA e IRPF se presentan después de cada trimestre. Estas son las fechas de 2026."
        : "The quarterly VAT and income tax returns are filed after each quarter. These are the 2026 dates.",
      sections: [
        { heading: es ? "Las fechas, trimestre a trimestre" : "The dates, quarter by quarter", paragraphs: deadlineLines },
        {
          heading: es ? "Si el último día cae en fin de semana" : "When the last day falls on a weekend",
          paragraphs: [
            es
              ? "Cuando el último día del plazo es sábado o domingo, el plazo termina el siguiente día hábil. Las fechas de arriba ya lo tienen en cuenta."
              : "When the last day of the window is a Saturday or a Sunday, the window closes on the next working day. The dates above already take that into account.",
          ],
        },
      ],
      limits: es
        ? [
            "Son los plazos generales de presentación. El plazo para domiciliar el pago es distinto y esta guía no lo cubre: compruébalo en el calendario de la Agencia Tributaria.",
            "No se tienen en cuenta los festivos locales ni autonómicos.",
            "Esta guía cubre 2026.",
          ]
        : [
            "These are the general filing windows. The window to set up a direct debit for the payment is a different one and this guide does not cover it: check the tax agency's calendar.",
            "Local and regional public holidays are not taken into account.",
            "This guide covers 2026.",
          ],
      sources: deadlineSources,
      tool: {
        href: "/calendario-fiscal.ics",
        label: es ? "Añadir los plazos a mi calendario" : "Add the dates to my calendar",
      },
    },
    {
      slug: "plazos-enero-2027-autonomos",
      checkedOn: "2026-12-11",
      title: es ? "Plazos de enero de 2027 para autónomos" : "January 2027 filing dates for autónomos",
      description: es
        ? "El cuarto trimestre de 2026 y los resúmenes anuales: qué modelos se presentan hasta el 20 de enero y cuáles hasta el 1 de febrero de 2027, y qué preparar en diciembre."
        : "The fourth quarter of 2026 and the annual summaries: which returns are due by 20 January and which by 1 February 2027, and what to prepare in December.",
      intro: es
        ? "Enero es el mes más cargado del año para un autónomo: el cuarto trimestre de 2026 y los resúmenes anuales se presentan en pocas semanas. Hay dos fechas."
        : "January is the busiest month of the year for an autónomo: the fourth quarter of 2026 and the annual summaries are due within a few weeks. Two dates matter.",
      sections: [
        {
          heading: es ? "Hasta el 20 de enero de 2027" : "Until 20 January 2027",
          paragraphs: [
            es
              ? "Modelo 111, si en el cuarto trimestre retuviste IRPF a profesionales o a empleados. Modelo 115, si alquilas un local para tu actividad y retuviste al arrendador. Si no es tu caso, no presentas ninguno de los dos."
              : "Modelo 111, if you withheld income tax from professionals or employees in the fourth quarter. Modelo 115, if you rent business premises and withheld tax from the landlord. If neither applies to you, you file neither.",
          ],
        },
        {
          heading: es ? "Hasta el 1 de febrero de 2027" : "Until 1 February 2027",
          paragraphs: [
            es
              ? "Modelo 303, el IVA del cuarto trimestre, y Modelo 130, el pago fraccionado del IRPF, si estás en estimación directa. Modelo 390, el resumen anual del IVA de 2026. Modelo 349, si en el trimestre facturaste a empresas de otros países de la Unión Europea."
              : "Modelo 303, the VAT of the fourth quarter, and Modelo 130, the income tax instalment, if you are in estimación directa. Modelo 390, the annual VAT summary of 2026. Modelo 349, if you invoiced businesses in other EU countries in the quarter.",
            es
              ? "Si durante 2026 presentaste el Modelo 111 o el 115, también su resumen anual: Modelo 190 y Modelo 180."
              : "If you filed Modelo 111 or 115 during 2026, their annual summaries too: Modelo 190 and Modelo 180.",
            es
              ? "El plazo habitual termina el 30 de enero, y el 31 para los resúmenes 190 y 180. En 2027 esos días son sábado y domingo, así que todo pasa al lunes 1 de febrero."
              : "The usual deadline is 30 January, and 31 January for the 190 and 180 summaries. In 2027 those days are a Saturday and a Sunday, so everything moves to Monday 1 February.",
          ],
        },
        {
          heading: es ? "Qué preparar en diciembre" : "What to prepare in December",
          paragraphs: [
            es
              ? "Comprueba que cada movimiento de tu actividad del año tiene su IVA indicado y cada gasto su factura. Reúne las facturas que emitiste en el cuarto trimestre y guarda los recibos de la cuota de autónomos: son un gasto deducible."
              : "Check that every business movement of the year has its VAT stated and every expense its invoice. Gather the invoices you issued in the fourth quarter, and keep the receipts of the Social Security contribution: they are a deductible expense.",
          ],
        },
        {
          heading: es ? "Cómo ayuda NEVIO" : "How NEVIO helps",
          paragraphs: [
            es
              ? "NEVIO muestra solo los modelos que presentas, te avisa 15 y 3 días antes de cada plazo, calcula tus modelos 303, 130 y 390 con la regla detrás de cada casilla y prepara los ficheros para importarlos en la Sede."
              : "NEVIO lists only the returns you file, reminds you 15 and 3 days before each deadline, works out your Modelos 303, 130 and 390 with the rule behind each box, and prepares the files to import on the Sede.",
          ],
        },
      ],
      limits: es
        ? [
            "La Agencia Tributaria aún no ha publicado su calendario de 2027. Publica ya el 1 de febrero de 2027 para el Modelo 303; las demás fechas aplican los plazos generales y el paso al siguiente día hábil.",
            "Con domiciliación bancaria, el plazo termina unos días antes: compruébalo en el calendario de la Agencia Tributaria.",
            "Las grandes empresas y quienes declaran cada mes siguen otras fechas. País Vasco, Navarra y Canarias tienen sus propias reglas.",
            "No es asesoramiento fiscal.",
          ]
        : [
            "The tax agency has not published its 2027 calendar yet. It already gives 1 February 2027 for Modelo 303; the other dates apply the general windows and the move to the next working day.",
            "With direct debit, the deadlines end a few days earlier: check the tax agency's calendar.",
            "Large companies and monthly filers follow other dates. The Basque Country, Navarre and the Canary Islands have their own rules.",
            "This is not tax advice.",
          ],
      sources: [
        {
          title: es ? "Calendario 2026: hasta el 1 de febrero de 2027 (Modelo 303)" : "2026 calendar: until 1 February 2027 (Modelo 303)",
          publisher: "Agencia Tributaria",
          url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/contenidos-lectura-facil/calendario-contribuyente-2026-simplificado-personas-fisicas/calendario-anual/febrero-2027/hasta-1-febrero-2027.html",
          consultedOn: "2026-12-11",
        },
        {
          title: es ? "Pagos fraccionados: plazos de declaración e ingreso (Modelo 130)" : "Payments on account: filing windows (Modelo 130)",
          publisher: "Agencia Tributaria",
          url: "https://sede.agenciatributaria.gob.es/Sede/irpf/retenciones-ingresos-cuenta-pagos-fraccionados/pagos-fraccionados/plazos-declaracion-ingreso.html",
          consultedOn: "2026-12-11",
        },
        {
          title: es ? "Calendario del contribuyente: hasta el 20 de enero (modelos 111 y 115 del cuarto trimestre)" : "Taxpayer calendar: until 20 January (fourth quarter Modelos 111 and 115)",
          publisher: "Agencia Tributaria",
          url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/calendario-contribuyente/calendario-contribuyente-2026/calendario-anual/enero/hasta-20-enero.html",
          consultedOn: "2026-12-11",
        },
        {
          title: es ? "Calendario del contribuyente: hasta el 30 de enero (modelos 130, 303, 349 y 390)" : "Taxpayer calendar: until 30 January (Modelos 130, 303, 349 and 390)",
          publisher: "Agencia Tributaria",
          url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/calendario-contribuyente/calendario-contribuyente-2026/calendario-anual/enero/hasta-30-enero.html",
          consultedOn: "2026-12-11",
        },
        {
          title: es ? "Calendario del contribuyente: resúmenes anuales 180 y 190" : "Taxpayer calendar: annual summaries 180 and 190",
          publisher: "Agencia Tributaria",
          url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/calendario-contribuyente/calendario-contribuyente-2026/calendario-anual/febrero/hasta-2-febrero.html",
          consultedOn: "2026-12-11",
        },
      ],
      tool: { href: "/calculadoras/modelo-303", label: es ? "Estimar mi Modelo 303" : "Estimate my Modelo 303" },
    },
    {
      slug: "baja-maternidad-paternidad-autonomos",
      checkedOn: "2026-12-13",
      title: es ? "Baja por maternidad y paternidad para autónomos: cuánto se cobra y qué pasa con la cuota" : "Maternity and paternity leave for autónomos: what you are paid and what happens to your contribution",
      description: es
        ? "La prestación por nacimiento y cuidado de menor para autónomos: 19 semanas, el 100 % de tu base reguladora, la cuota bonificada durante el descanso y cómo tributa."
        : "The birth and childcare benefit for autónomos: 19 weeks, 100% of your regulatory base, the contribution discounted during the leave, and how it is taxed.",
      intro: es
        ? "Un autónomo tiene el mismo permiso que un asalariado cuando nace o llega un hijo. Se llama prestación por nacimiento y cuidado de menor, es igual para los dos progenitores y la paga la Seguridad Social. Lo que cambia es cómo se calcula el importe: depende de la base por la que cotizas, no de lo que facturas."
        : "An autónomo has the same leave as an employee when a child is born or arrives. It is called the birth and childcare benefit (prestación por nacimiento y cuidado de menor), it is the same for both parents, and Social Security pays it. What changes is how the amount is worked out: it depends on the base you contribute on, not on what you invoice.",
      sections: [
        {
          heading: es ? "Cuánto dura" : "How long it lasts",
          paragraphs: [
            es
              ? "19 semanas para cada progenitor, por nacimientos, adopciones, guardas o acogimientos desde el 31 de julio de 2025. No se pueden ceder al otro progenitor."
              : "19 weeks for each parent, for births, adoptions and foster placements since 31 July 2025. They cannot be transferred to the other parent.",
            es
              ? "6 semanas son obligatorias: seguidas, a jornada completa y justo después del nacimiento o de la resolución de adopción o acogimiento. Otras 11 se usan dentro de los primeros 12 meses, por semanas sueltas o acumuladas. Las 2 últimas son flexibles y se pueden usar hasta que el menor cumpla 8 años."
              : "6 weeks are compulsory: in a row, full time and straight after the birth or the adoption or fostering decision. Another 11 are used within the first 12 months, as single weeks or together. The last 2 are flexible and can be used until the child turns 8.",
            es
              ? "En una familia monoparental son 32 semanas: 28 en los primeros 12 meses y 4 flexibles hasta los 8 años."
              : "A single-parent family has 32 weeks: 28 in the first 12 months and 4 flexible ones until the child turns 8.",
          ],
        },
        {
          heading: es ? "Cuánto se cobra" : "What you are paid",
          paragraphs: [
            es
              ? "El 100 % de tu base reguladora, cada día del descanso. En el régimen de autónomos, la base reguladora diaria es la suma de tus bases de cotización de los seis meses anteriores al mes previo al nacimiento, dividida entre 180."
              : "100% of your regulatory base, for each day of the leave. In the self-employed scheme, the daily regulatory base is the sum of your contribution bases of the six months before the month preceding the birth, divided by 180.",
            es
              ? `Un ejemplo: con una base de ${euros(100_000)} al mes en esos seis meses, sale ${euros(3_333)} al día. Las 19 semanas son 133 días: unos ${euros(443_333)} en total.`
              : `An example: with a base of ${euros(100_000)} a month over those six months, it comes to ${euros(3_333)} a day. The 19 weeks are 133 days: about ${euros(443_333)} in all.`,
            es
              ? "Por eso la base que eliges importa: cobras según lo que has cotizado en esos seis meses, aunque factures mucho más. Subir la base a última hora apenas cambia el resultado, porque cuentan los seis meses completos."
              : "That is why the base you choose matters: you are paid according to what you contributed in those six months, even if you invoice far more. Raising the base at the last minute barely changes the result, because the six full months count.",
          ],
        },
        {
          heading: es ? "Quién tiene derecho" : "Who is entitled",
          paragraphs: [
            es
              ? "Hay que estar de alta como autónomo, o en una situación asimilada, y al corriente en el pago de las cuotas. Si debes alguna, la Seguridad Social te invita a pagarla antes de abonarte la prestación."
              : "You have to be registered as an autónomo, or in an equivalent situation, and up to date with your contributions. If you owe any, Social Security invites you to pay them before it pays the benefit.",
            es
              ? "La cotización mínima depende de tu edad. Con menos de 21 años no se pide ninguna. De 21 a 25 años: 90 días cotizados en los 7 años anteriores, o 180 días en toda tu vida laboral. Con 26 años o más: 180 días en los 7 años anteriores, o 360 días en toda tu vida laboral."
              : "The minimum contribution period depends on your age. Under 21, none is required. From 21 to 25: 90 days of contributions in the previous 7 years, or 180 days over your whole working life. At 26 or over: 180 days in the previous 7 years, or 360 days over your whole working life.",
          ],
        },
        {
          heading: es ? "Qué pasa con la cuota de autónomos" : "What happens to your contribution",
          paragraphs: [
            es
              ? "Sigues de alta durante el descanso, pero la cuota está bonificada: el 100 % de la cuota por contingencias comunes, sin contar la parte de incapacidad temporal, calculada sobre tu base media de los 12 meses anteriores. En la práctica dejas de pagar casi toda la cuota mientras dura el descanso."
              : "You stay registered during the leave, but the contribution is discounted: 100% of the contribution for common contingencies, leaving out the temporary-incapacity part, worked out on your average base of the previous 12 months. In practice you stop paying nearly all of the contribution while the leave lasts.",
            es
              ? "Hay una segunda bonificación para las autónomas que se dan de baja por nacimiento, adopción o acogimiento y vuelven a la actividad en los dos años siguientes: el 80 % de la cuota por contingencias comunes durante 24 meses."
              : "There is a second discount for self-employed women who deregister because of a birth, adoption or foster placement and come back to their activity within the next two years: 80% of the contribution for common contingencies for 24 months.",
          ],
        },
        {
          heading: es ? "Trabajar a media jornada" : "Working half time",
          paragraphs: [
            es
              ? "Las 6 semanas obligatorias son siempre a jornada completa. En las demás, un autónomo puede combinar el descanso con su actividad, pero solo de una forma: reduciendo la actividad al 50 %."
              : "The 6 compulsory weeks are always full time. In the others, an autónomo can combine the leave with the activity, but in one way only: cutting the activity to 50%.",
          ],
        },
        {
          heading: es ? "Cómo tributa" : "How it is taxed",
          paragraphs: [
            es
              ? "La prestación por maternidad o paternidad de la Seguridad Social está exenta del IRPF, hasta el máximo que paga la Seguridad Social. No es un ingreso de tu actividad: no entra en tu Modelo 130 ni lleva IVA."
              : "The Social Security maternity or paternity benefit is exempt from income tax, up to the maximum Social Security pays. It is not income of your activity: it does not go into your Modelo 130 and carries no VAT.",
            es
              ? "Tus obligaciones con Hacienda siguen: mientras estés de alta en el censo, los modelos trimestrales se presentan aunque ese trimestre no hayas facturado. Y la cuota que la bonificación te ahorra no la has pagado, así que no es un gasto deducible."
              : "Your duties with the tax agency go on: while you are on the census, the quarterly returns are filed even if you invoiced nothing that quarter. And the contribution the discount saves you was not paid, so it is not a deductible expense.",
          ],
        },
        {
          heading: es ? "Cómo se pide" : "How to apply",
          paragraphs: [
            es
              ? "Se solicita al Instituto Nacional de la Seguridad Social: en línea en el portal Tu Seguridad Social, con certificado digital o Cl@ve, por correo o en un centro de atención con cita previa. El portal permite simular el importe y la duración antes de pedirla."
              : "You apply to the National Social Security Institute (INSS): online on the Tu Seguridad Social portal, with a digital certificate or Cl@ve, by post, or at an office by appointment. The portal lets you simulate the amount and the length before you apply.",
            es
              ? "Hacen falta la solicitud, el documento de identidad de los progenitores, el informe de maternidad del servicio público de salud y el libro de familia o la inscripción en el Registro Civil. En una adopción o un acogimiento, la resolución que lo acuerda."
              : "You need the application, the parents' identity documents, the maternity report of the public health service and the family book or the entry in the Civil Register. For an adoption or a foster placement, the decision that grants it.",
          ],
        },
        {
          heading: es ? "Cómo ayuda NEVIO" : "How NEVIO helps",
          paragraphs: [
            es
              ? "NEVIO sigue tu cuota de autónomos mes a mes, así que ves la base por la que cotizas antes de que cuenten los seis meses. Durante el descanso te sigue avisando de cada plazo trimestral y calcula tus modelos con lo que hayas facturado, aunque sea cero."
              : "NEVIO follows your contribution month by month, so you see the base you contribute on before the six months start to count. During the leave it keeps reminding you of each quarterly deadline and works out your returns with what you invoiced, even if that is nothing.",
          ],
        },
      ],
      limits: es
        ? [
            "El permiso se amplía por parto, adopción o acogimiento múltiple, por discapacidad del menor y por parto prematuro u hospitalización: pregunta a la Seguridad Social por tu caso.",
            "Si cumples todo salvo la cotización mínima, existe un subsidio no contributivo, más corto y de importe fijo.",
            "Para nacimientos desde el 2 de agosto de 2024 y anteriores al 31 de julio de 2025, las semanas flexibles se piden aparte.",
            "La bonificación de la cuota tiene sus propias condiciones: compruébalas con la Seguridad Social antes de contar con ella.",
            "Los autónomos del mar y los del sistema agrario siguen reglas propias. Algunas comunidades autónomas añaden ayudas por nacimiento.",
            "No es asesoramiento fiscal ni laboral.",
          ]
        : [
            "The leave is longer for multiple births, adoptions or placements, for a child with a disability, and for a premature birth or a hospital stay: ask Social Security about your case.",
            "If you meet everything except the minimum contribution period, there is a non-contributory allowance, shorter and of a fixed amount.",
            "For births from 2 August 2024 and before 31 July 2025, the flexible weeks are requested separately.",
            "The contribution discount has its own conditions: check them with Social Security before you count on it.",
            "Self-employed seafarers and those in the farming scheme follow their own rules. Some autonomous communities add birth aid of their own.",
            "This is not tax or employment advice.",
          ],
      sources: [
        {
          title: es ? "Prestación por nacimiento y cuidado de menor: requisitos, base reguladora y cuantía" : "Birth and childcare benefit: requirements, regulatory base and amount",
          publisher: "Seguridad Social",
          url: "https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/PrestacionesPensionesTrabajadores/6b96a085-4dc0-47af-b2cb-97e00716791e?changeLanguage=es",
          consultedOn: "2026-12-13",
        },
        {
          title: es ? "Cómo pedir la prestación por nacimiento y cuidado de menor (reparto de las 19 semanas)" : "How to apply for the birth and childcare benefit (how the 19 weeks are split)",
          publisher: "Revista de la Seguridad Social",
          url: "https://revista.seg-social.es/en/-/c%C3%B3mo-pedir-la-prestaci%C3%B3n-por-nacimiento-y-cuidado-de-menor",
          consultedOn: "2026-12-13",
        },
        {
          title: es
            ? "Reducciones y bonificaciones a la cotización: artículos 38 y 38 bis de la LETA (documento 142496)"
            : "Reductions and discounts on contributions: articles 38 and 38 bis of the LETA (document 142496)",
          publisher: "Seguridad Social",
          url: "https://www.seg-social.es/descarga/es/142496",
          consultedOn: "2026-12-13",
        },
        {
          title: es ? "Retribuciones por maternidad o paternidad exentas del IRPF (artículo 7.h de la Ley del IRPF)" : "Maternity or paternity pay exempt from income tax (article 7.h of the income tax law)",
          publisher: "Agencia Tributaria",
          url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-especifico-personas-discapacidad/irpf-2024/no-tributan-impuesto-sobre-renta-fisicas/retribuciones-maternidad-paternidad.html",
          consultedOn: "2026-12-13",
        },
      ],
      tool: { href: "/calculadoras/cuota-autonomos", label: es ? "Calcular mi cuota de autónomos" : "Work out my contribution" },
    },
    {
      slug: "iva-deducible-autonomos-limites",
      checkedOn: checks.version,
      title: es
        ? "IVA deducible para autónomos: tres límites que conviene revisar"
        : "Deducting VAT as a self-employed person: three limits worth checking",
      description: es
        ? "No todo el IVA que pagas es deducible. Tres límites frecuentes en 2026: la factura completa, el coche de uso mixto y los regalos a clientes."
        : "Not all the VAT you pay is deductible. Three common limits in 2026: the complete invoice, a car used for work and private life, and gifts to clients.",
      intro: es
        ? "En el Modelo 303 restas el IVA que has pagado en tus gastos del IVA que has cobrado. Pero ese IVA solo se resta si cumple ciertas condiciones."
        : "In Modelo 303 you subtract the VAT you paid on your expenses from the VAT you charged. But that VAT is only subtracted when certain conditions are met.",
      sections: [
        {
          heading: es ? "1. Necesitas la factura completa" : "1. You need the complete invoice",
          paragraphs: [
            es
              ? "El IVA soportado solo se deduce si tienes la factura completa a tu nombre."
              : "VAT paid is deducted only when you hold the complete invoice in your name.",
          ],
        },
        {
          heading: es ? "2. El coche de uso mixto" : "2. The car used for both work and private life",
          paragraphs: [
            es
              ? `Un turismo que usas en la actividad y también en privado se presume afecto a la actividad al ${checks.value.mixedUseCarPresumedPercent} %. En ese caso solo se deduce esa parte del IVA.`
              : `A car used both for the activity and in private is presumed used for the activity at ${checks.value.mixedUseCarPresumedPercent}%. Only that share of the VAT is then deducted.`,
          ],
        },
        {
          heading: es ? "3. Los regalos a clientes" : "3. Gifts to clients",
          paragraphs: [
            es
              ? "El IVA de los bienes que regalas a clientes como atención no es deducible."
              : "VAT on goods given to clients as a courtesy is not deductible.",
          ],
        },
      ],
      limits: es
        ? [
            "La ley del IVA tiene otros límites que esta guía no cubre.",
            "NEVIO trata como deducible todo el IVA de los gastos de tu actividad y te señala dónde puede ser demasiado. No cambia ninguna cifra por ti.",
            "No es asesoramiento fiscal.",
          ]
        : [
            "The VAT law has other limits this guide does not cover.",
            "NEVIO treats all the VAT on your business expenses as deductible and points out where that may be too much. It changes no figure for you.",
            "This is not tax advice.",
          ],
      sources: checks.sources,
      tool: { href: "/calculadoras/modelo-303", label: es ? "Calcular mi Modelo 303" : "Estimate my Modelo 303" },
    },
    {
      slug: "retencion-irpf-facturas-autonomos",
      checkedOn: withholding.version,
      title: es
        ? `Retención de IRPF en las facturas de un profesional: ${withheld.join(" % o ")} %`
        : `Income tax withheld on a professional's invoices in Spain: ${withheld.join("% or ")}%`,
      description: es
        ? "Qué retención de IRPF lleva la factura de un profesional autónomo en 2026, cuándo se aplica el tipo reducido y cómo se resta en el Modelo 130."
        : "What income tax a self-employed professional's invoice carries in 2026, when the reduced rate applies and how it is subtracted in Modelo 130.",
      intro: es
        ? "Cuando un profesional factura a una empresa o a otro autónomo, el cliente retiene una parte de la factura y la ingresa en Hacienda a cuenta del IRPF del profesional."
        : "When a professional invoices a company or another self-employed person, the client keeps part of the invoice and pays it to the tax agency on account of the professional's income tax.",
      sections: [
        {
          heading: es ? "Los porcentajes en 2026" : "The percentages in 2026",
          paragraphs: [
            es
              ? "En las actividades profesionales la retención general es del 15 %."
              : "For professional activities the general rate is 15%.",
            es
              ? "Es del 7 % en el año en que empiezas la actividad y en los dos años siguientes."
              : "It is 7% in the year you start the activity and in the two following years.",
          ],
        },
        {
          heading: es ? "Qué pasa con lo retenido" : "What happens to what was withheld",
          paragraphs: [
            es
              ? "Lo que te retienen tus clientes ya está pagado a cuenta de tu IRPF. Por eso se resta en el Modelo 130 del trimestre y, al final, en la declaración de la Renta."
              : "What your clients withhold is already paid on account of your income tax. That is why it is subtracted in the quarter's Modelo 130 and, in the end, in the yearly return.",
          ],
        },
      ],
      limits: es
        ? [
            "NEVIO no decide qué porcentaje te corresponde: usa el que aparece en tu factura.",
            "No se cubren otros porcentajes de retención ni las actividades que no son profesionales.",
            "Esta guía cubre 2026.",
          ]
        : [
            "NEVIO does not decide which percentage applies to you: it uses the one printed on your invoice.",
            "Other withholding percentages and activities that are not professional ones are not covered.",
            "This guide covers 2026.",
          ],
      sources: withholding.sources,
      tool: {
        href: "/calculadoras/cuanto-apartar",
        label: es ? "Calcular cuánto apartar este trimestre" : "Work out how much to set aside",
      },
    },
    {
      slug: "tipos-de-iva-2026",
      checkedOn: rates.version,
      title: es
        ? `Tipos de IVA en 2026: ${rates.value.rate_21} %, ${rates.value.rate_10} % y ${rates.value.rate_4} %`
        : `VAT rates in Spain in 2026: ${rates.value.rate_21}%, ${rates.value.rate_10}% and ${rates.value.rate_4}%`,
      description: es
        ? "Los tipos de IVA vigentes en España en 2026 y la diferencia entre una operación sin IVA y el tipo cero. Con la fuente de la Agencia Tributaria."
        : "The VAT rates in force in Spain in 2026 and the difference between an operation without VAT and the zero rate. With the tax agency source.",
      intro: es
        ? "En tus facturas aplicas el tipo de IVA que corresponde a lo que vendes. Estos son los tipos de 2026."
        : "On your invoices you apply the VAT rate of what you sell. These are the 2026 rates.",
      sections: [
        {
          heading: es ? "Los tres tipos" : "The three rates",
          paragraphs: [
            es
              ? `El tipo general es el ${rates.value.rate_21} %. El tipo reducido es el ${rates.value.rate_10} % y el superreducido, el ${rates.value.rate_4} %.`
              : `The general rate is ${rates.value.rate_21}%. The reduced rate is ${rates.value.rate_10}% and the super-reduced one is ${rates.value.rate_4}%.`,
          ],
        },
        {
          heading: es ? "Facturas sin IVA" : "Invoices without VAT",
          paragraphs: [
            es
              ? "Una factura sin IVA corresponde a una operación exenta o a una operación que no está sujeta al IVA español. No es lo mismo que el tipo del 0 %."
              : "An invoice without VAT is an exempt operation or an operation outside Spanish VAT. It is not the same as the 0% rate.",
          ],
        },
      ],
      limits: es
        ? [
            "NEVIO no decide qué tipo se aplica a un bien o a un servicio: usas el de tu factura.",
            "No se cubren los tipos temporales de la energía de 2026 ni el recargo de equivalencia.",
            "Esta guía cubre 2026.",
          ]
        : [
            "NEVIO does not decide which rate applies to a good or a service: you use the one on your invoice.",
            "The temporary 2026 energy rates and the equivalence surcharge are not covered.",
            "This guide covers 2026.",
          ],
      sources: rates.sources,
      tool: { href: "/calculadoras/modelo-303", label: es ? "Calcular mi Modelo 303" : "Estimate my Modelo 303" },
    },
    {
      slug: "alta-autonomo-paso-a-paso",
      title: es ? "Darse de alta como autónomo, paso a paso (2026)" : "Registering as autónomo, step by step (2026)",
      description: es
        ? "Los cinco pasos para darte de alta como autónomo en 2026, en orden: identificación, Modelo 036, alta en el RETA, cuota reducida y primer trimestre."
        : "The five steps to register as autónomo in 2026, in order: identification, Modelo 036, RETA registration, reduced contribution and first quarter.",
      checkedOn: "2026-12-07",
      intro: es
        ? "Darte de alta son dos trámites, uno en Hacienda y otro en la Seguridad Social, los dos antes de empezar a trabajar. Este es el orden, con los plazos que cuestan dinero si se pasan."
        : "Registering takes two steps, one with the tax agency and one with the Seguridad Social, both before you start working. Here is the order, with the deadlines that cost money when missed.",
      sections: [
        {
          heading: es ? "1. Prepara tu identificación" : "1. Get ready to identify yourself",
          paragraphs: [
            es
              ? "Necesitas tu DNI o NIE y una forma de identificarte en internet: certificado electrónico, DNI electrónico o Cl@ve. Los dos trámites se hacen en línea."
              : "You need your DNI or NIE and a way to sign in online: an electronic certificate, the electronic DNI or Cl@ve. Both steps are done online.",
          ],
        },
        {
          heading: es ? "2. Alta en Hacienda: Modelo 036" : "2. Tax agency: Modelo 036",
          paragraphs: [
            es
              ? "El Modelo 036 es la declaración censal: dice a Hacienda qué actividad haces, dónde, desde cuándo y qué impuestos te tocan. Se presenta antes de empezar. Desde el 3 de febrero de 2025 ya no existe el 037: todos usan el 036."
              : "Modelo 036 is the census declaration: it tells the tax agency what you do, where, from when and which taxes apply. File it before you start. Since 3 February 2025 Modelo 037 no longer exists: everyone uses 036.",
            es
              ? "Elige bien el epígrafe del IAE de tu actividad: decide si eres profesional o empresario, y con ello la retención de tus facturas y el Modelo 130."
              : "Choose your activity code (epígrafe del IAE) carefully: it decides whether you are a professional or a business, and with it the withholding on your invoices and Modelo 130.",
          ],
        },
        {
          heading: es ? "3. Alta en la Seguridad Social (RETA)" : "3. Seguridad Social (RETA)",
          paragraphs: [
            es
              ? "Te das de alta en el RETA en el portal Import@ss, antes de empezar y como mucho 60 días antes. Si lo haces tarde, cuenta desde el día 1 de ese mes y pagas el mes entero, y puedes perder reducciones."
              : "You register in the RETA on the Import@ss portal, before you start and up to 60 days in advance. Registering late counts from the first of that month, you pay the whole month and you may lose reductions.",
            es
              ? "El alta pide una previsión de tu rendimiento neto mensual: fija tu tramo de cuota, que puedes cambiar durante el año."
              : "The registration asks for an estimate of your monthly net income: it sets your contribution bracket, which you can change during the year.",
          ],
        },
        {
          heading: es ? "4. Pide la cuota reducida" : "4. Ask for the reduced contribution",
          paragraphs: [
            es
              ? `Si es tu primera alta, o no estuviste de alta en los dos años anteriores, puedes pagar ${euros(reduced.value.monthlyMinor)} al mes durante ${reduced.value.months} meses. Se pide en la misma solicitud de alta: no se aplica sola.`
              : `If it is your first registration, or you were not registered in the two years before, you can pay ${euros(reduced.value.monthlyMinor)} a month for ${reduced.value.months} months. You ask for it in the registration itself: it is not applied on its own.`,
          ],
        },
        {
          heading: es ? "5. Tu primer trimestre" : "5. Your first quarter",
          paragraphs: [
            es
              ? "Desde la primera factura, guarda cada ingreso y gasto con su factura. Cada trimestre presentas el Modelo 303 de IVA y, en la mayoría de los casos, el Modelo 130 del IRPF. En tus dos primeros años con beneficio, puedes reducir un 20 % tu rendimiento neto en la Renta."
              : "From the first invoice, keep every income and expense with its invoice. Every quarter you file Modelo 303 for VAT and, in most cases, Modelo 130 for income tax. In your first two profitable years, you can cut your net income by 20% in the yearly return.",
          ],
        },
      ],
      limits: es
        ? ["No cubre el alta como sociedad ni los colectivos especiales (agrario, mar, artistas).", "El País Vasco y Navarra tienen sus propias haciendas."]
        : ["Registration as a company and the special groups (farming, sea, artists) are not covered.", "The Basque Country and Navarre have their own tax agencies."],
      sources: [...howToRegisterAsAutonomoInSpain.sources, ...reduced.sources],
      tool: { href: "/calculadoras/cuota-autonomos", label: es ? "Calcular mi cuota" : "Estimate my contribution" },
    },
    {
      slug: "renta-autonomo-con-nevio",
      title: es ? "La Renta de un autónomo con NEVIO, paso a paso" : "An autónomo's annual return with NEVIO, step by step",
      description: es
        ? "Cómo llevar a Renta Web lo que NEVIO prepara durante el año: libros registro importados en el apartado D1, retenciones, pagos del 130 y deducciones."
        : "How to take what NEVIO prepares during the year into Renta Web: record books imported into section D1, withholdings, Modelo 130 instalments and deductions.",
      checkedOn: "2026-12-07",
      intro: es
        ? "Si estás en estimación directa, Renta Web puede leer tus libros registro y rellenar solo el apartado de actividades económicas. NEVIO te los da en el formato oficial."
        : "In estimación directa, Renta Web can read your record books and fill the economic activities section itself. NEVIO gives you them in the official format.",
      sections: [
        {
          heading: es ? "1. Descarga tus libros registro del año" : "1. Download the year's record books",
          paragraphs: [
            es
              ? "En Impuestos, en Libros registro, elige el cuarto trimestre: el fichero va del 1 de enero al 31 de diciembre. Antes, completa el NIF y el número de factura de tus proveedores en Movimientos: sin ellos, esas líneas fallan."
              : "In Taxes, under Record books, choose the fourth quarter: the file covers 1 January to 31 December. First, add your suppliers' tax id and invoice number in Transactions: without them those lines fail.",
          ],
        },
        {
          heading: es ? "2. Impórtalos en el apartado D1" : "2. Import them into section D1",
          paragraphs: [
            es
              ? "En Renta Web, abre el apartado D1, rendimientos de actividades económicas en estimación directa, y pulsa Importar Libros Registro (XLSX). Los ingresos y gastos se reparten solos en sus casillas, y también las retenciones que te hicieron."
              : "In Renta Web, open section D1, income from economic activities in estimación directa, and press Import record books (XLSX). Income and expenses go into their boxes by themselves, and so do the withholdings made on you.",
          ],
        },
        {
          heading: es ? "3. Revisa lo que ya pagaste" : "3. Check what you already paid",
          paragraphs: [
            es
              ? "Los pagos de tus cuatro modelos 130 y las retenciones de tus clientes se restan de la cuota. En NEVIO tienes las dos cifras del año en la tarjeta de la Renta."
              : "The instalments of your four Modelos 130 and your clients' withholdings are taken off the tax due. NEVIO shows both figures for the year on the Renta card.",
          ],
        },
        {
          heading: es ? "4. Añade tus deducciones" : "4. Add your deductions",
          paragraphs: [
            es
              ? "Plan de pensiones, reducción por inicio de actividad, deducciones de tu comunidad: la pantalla Posibles ahorros te dice cuáles te aplican y con qué regla. Luego revisa cada casilla y presenta tú."
              : "Pension plan, the new activity reduction, your region's credits: the Possible savings screen says which apply to you and under which rule. Then check every box and file it yourself.",
          ],
        },
      ],
      limits: es
        ? ["Las casillas de la Renta 2026 se publican a principios de 2027. Esta guía describe el formulario de la Renta 2025.", "NEVIO no presenta la declaración. Revisa cada casilla antes de presentar."]
        : ["The 2026 return's boxes are published in early 2027. This guide describes the 2025 form.", "NEVIO does not file the return. Check every box before you file."],
      sources: [
        { title: "Libros registro en soporte electrónico: importación en Renta Web", publisher: "Agencia Tributaria", url: "https://sede.agenciatributaria.gob.es/Sede/iva/facturacion-registro/libros-registro-iva/libro-registro-soporte-electronico.html", consultedOn: "2026-12-07" },
        { title: "Formatos de los Libros Registro de IVA e IRPF", publisher: "Agencia Tributaria", url: "https://sede.agenciatributaria.gob.es/static_files/Sede/Tema/IVA/Fact_registro/Libros_registro/Formato_Electronico_Comun_Libros_Registro_IVA_IRPF.pdf", consultedOn: "2026-12-07" },
      ],
      tool: { href: "/taxes#libros-registro", label: es ? "Descargar mis libros registro" : "Download my record books" },
    },
    {
      slug: "cartas-de-hacienda",
      title: es ? "Me ha llegado una carta de Hacienda: qué es y cuánto plazo tengo" : "A letter from the tax agency: what it is and how long you have",
      description: es
        ? "Requerimiento, propuesta de liquidación, liquidación provisional o apremio: cómo reconocer cada carta de Hacienda, su plazo y qué preparar."
        : "Information request, proposed or provisional assessment, enforcement order: how to tell each tax agency letter apart, its deadline and what to prepare.",
      checkedOn: "2026-12-07",
      intro: es
        ? "La mayoría de las cartas de Hacienda a un autónomo son de cuatro tipos. El título de la notificación dice cuál es, y cada uno tiene su plazo. Lo primero es no dejarla sin abrir."
        : "Most letters the tax agency sends an autónomo are of four kinds. The heading of the notice says which one it is, and each has its own deadline. The first thing is not to leave it unopened.",
      sections: [
        {
          heading: es ? "Ábrela a tiempo" : "Open it in time",
          paragraphs: [
            es
              ? "Una notificación electrónica que no abres en 10 días naturales desde que está disponible se da por rechazada, y el trámite sigue como si la hubieras leído. Los plazos empiezan a contar igualmente."
              : "An electronic notice you do not open within 10 calendar days of it being available counts as rejected, and the procedure goes on as if you had read it. The deadlines start running all the same.",
          ],
        },
        {
          heading: es ? "Requerimiento: te piden documentos" : "Information request: they ask for documents",
          paragraphs: [
            es
              ? "Te piden facturas, justificantes o explicaciones. No es una multa. Se contesta por la Sede con lo que piden, en el plazo que indica la carta, normalmente 10 días hábiles. Contesta aunque no tengas todo."
              : "They ask for invoices, receipts or explanations. It is not a fine. You answer on the Sede with what they ask for, within the deadline in the letter, usually 10 working days. Answer even if you do not have everything.",
          ],
        },
        {
          heading: es ? "Propuesta de liquidación: la «paralela»" : "Proposed assessment: the 'paralela'",
          paragraphs: [
            es
              ? "Hacienda cree que tu declaración no cuadra y propone otro resultado. Puedes presentar alegaciones con pruebas en el plazo de la carta, entre 10 y 15 días hábiles. Si no dices nada, la propuesta se convierte en liquidación."
              : "The tax agency thinks your return does not add up and proposes another result. You can file objections with evidence within the letter's deadline, between 10 and 15 working days. If you say nothing, the proposal becomes an assessment.",
          ],
        },
        {
          heading: es ? "Liquidación provisional: hay que pagar o recurrir" : "Provisional assessment: pay or appeal",
          paragraphs: [
            es
              ? "Si te la notifican entre el día 1 y el 15 del mes, pagas hasta el día 20 del mes siguiente; si es entre el 16 y el final del mes, hasta el día 5 del segundo mes siguiente. Si no estás de acuerdo, tienes un mes para el recurso de reposición o la reclamación económico-administrativa."
              : "If it is notified between the 1st and the 15th of the month, you pay by the 20th of the next month; between the 16th and the end of the month, by the 5th of the month after. If you disagree, you have one month for an appeal for reconsideration or an economic-administrative claim.",
          ],
        },
        {
          heading: es ? "Providencia de apremio: ya hay recargo" : "Enforcement order: a surcharge already applies",
          paragraphs: [
            es
              ? "Llega cuando una deuda no se pagó a tiempo. Lleva un recargo que sube cuanto más tardas en pagar. Paga en el plazo de la carta para que el recargo sea el menor posible."
              : "It comes when a debt was not paid in time. It carries a surcharge that grows the longer you wait. Pay within the letter's deadline to keep the surcharge as small as possible.",
          ],
        },
        {
          heading: es ? "Cómo te ayuda NEVIO" : "How NEVIO helps",
          paragraphs: [
            es
              ? "Si la carta es sobre un trimestre, en NEVIO tienes las cifras de tu 303 y tu 130 casilla por casilla, con la regla de cada una, y tus justificantes enlazados a cada movimiento. Es lo que suelen pedir."
              : "If the letter is about a quarter, NEVIO has your 303 and 130 box by box, with the rule behind each, and your receipts linked to each movement. That is usually what they ask for.",
          ],
        },
      ],
      limits: es
        ? ["Esta guía no es asesoramiento. Ante una propuesta de liquidación o una sanción, consulta a un asesor fiscal antes de contestar.", "Los plazos exactos son siempre los que indica tu carta."]
        : ["This guide is not advice. Faced with a proposed assessment or a penalty, ask a tax adviser before you answer.", "The exact deadlines are always the ones in your letter."],
      sources: [
        { title: "Ley 58/2003, General Tributaria (artículos 62 y 104 a 112)", publisher: "BOE", url: "https://www.boe.es/buscar/act.php?id=BOE-A-2003-23186", consultedOn: "2026-12-07" },
      ],
      tool: { href: "/taxes", label: es ? "Ver mis cifras por trimestre" : "See my figures by quarter" },
    },
    {
      slug: "renta-2026-me-sale-a-devolver",
      checkedOn: filingObligation2026.version,
      title: es ? "¿Te sale a devolver la Renta 2026? Cómo saberlo con tu nómina" : "Will your 2026 Renta be a refund? Work it out from your payslip",
      description: es
        ? "Si te retuvieron más IRPF del que te toca, Hacienda te lo devuelve. Cómo saberlo antes de la campaña y quién está obligado a declarar."
        : "If more income tax was withheld than you owe, Hacienda pays it back. How to know before the campaign, who has to file, and when it is worth filing anyway.",
      intro: es
        ? "Tu empresa te retiene IRPF en cada nómina con una estimación. La declaración de la Renta compara esa retención con el impuesto real del año: si te retuvieron de más, te devuelven la diferencia; si te retuvieron de menos, pagas."
        : "Your employer withholds income tax from every payslip using an estimate. The Renta compares what was withheld with the real tax for the year: too much withheld and you get the difference back, too little and you pay.",
      sections: [
        {
          heading: es ? "Por qué sale a devolver" : "Why it comes out as a refund",
          paragraphs: [
            es
              ? "Las causas más habituales: cambiaste de trabajo o tuviste dos pagadores, estuviste parte del año en paro, tienes hijos o un ascendiente a cargo que la empresa no conocía, o cobras cerca del salario mínimo y te aplica la deducción por obtención de rendimientos del trabajo."
              : "The usual causes: you changed jobs or had two payers, you were unemployed part of the year, you have children or a dependent parent your employer did not know about, or you earn close to the minimum wage and the deduction for employment income applies.",
          ],
        },
        {
          heading: es ? "Quién está obligado a declarar" : "Who has to file",
          paragraphs: [
            es
              ? `Con solo rendimientos del trabajo, declaras si cobras más de ${euros(filingObligation2026.value.onePayerMinor)} brutos al año de un pagador. El límite baja a ${euros(filingObligation2026.value.severalPayersMinor)} si el segundo y demás pagadores te pagaron, juntos, más de ${euros(filingObligation2026.value.secondPayersMinor)}.`
              : `With employment income only, you file if you earn more than ${euros(filingObligation2026.value.onePayerMinor)} gross a year from one payer. The limit falls to ${euros(filingObligation2026.value.severalPayersMinor)} when the second and other payers paid you more than ${euros(filingObligation2026.value.secondPayersMinor)} together.`,
            es
              ? "Si no estás obligado pero te sale a devolver, preséntala igualmente: es la única forma de recuperar lo que te retuvieron de más. Si eres autónomo, declaras siempre."
              : "If you do not have to file but the result is a refund, file anyway: it is the only way to get back what was over-withheld. If you are self-employed, you always file.",
          ],
        },
        {
          heading: es ? "Cómo calcularlo antes de la campaña" : "How to work it out before the campaign",
          paragraphs: [
            es
              ? "Necesitas tres cifras del certificado de retenciones que te da tu empresa (o de la suma de tus nóminas): el salario bruto, tus cotizaciones a la Seguridad Social y las retenciones de IRPF. Con tu comunidad, tu edad y tus hijos, la calculadora de NEVIO te da el resultado línea a línea."
              : "You need three figures from the withholding certificate your employer gives you (or the sum of your payslips): gross pay, your Social Security contributions and the income tax withheld. With your region, your age and your children, NEVIO's calculator gives the result line by line.",
            es
              ? "Cuando abra la campaña, compara tu cálculo con el borrador de la Agencia Tributaria. Si no coinciden, busca qué falta antes de confirmar."
              : "When the campaign opens, compare your figure with the tax agency's draft. If they differ, find out what is missing before you confirm it.",
          ],
        },
      ],
      limits: es
        ? ["La calculadora cubre a un asalariado en régimen común, con la comparación individual o conjunta: sin plan de pensiones, alquileres ni ahorro, y las deducciones autonómicas son las que escribes tú.", "País Vasco y Navarra tienen su propio impuesto.", "No es asesoramiento fiscal."]
        : ["The calculator covers an employee in the common regime, with the individual or joint comparison: no pension plan, rental income or savings, and the regional credits are the ones you enter.", "The Basque Country and Navarre have their own tax.", "This is not tax advice."],
      sources: [...filingObligation2026.sources, ...employmentDeduction2026.sources.slice(0, 1)],
      tool: { href: "/calculadoras/renta", label: es ? "Calcular mi Renta 2026" : "Work out my 2026 Renta" },
    },
    {
      slug: "deduccion-rendimientos-trabajo-salario-minimo-2026",
      checkedOn: employmentDeduction2026.version,
      title: es ? `Deducción de ${euros(employmentDeduction2026.value.fullMinor)} en la Renta 2026 para sueldos bajos` : `The ${euros(employmentDeduction2026.value.fullMinor)} deduction for low salaries in the 2026 Renta`,
      description: es
        ? "Quién cobra hasta el salario mínimo no paga IRPF en la Renta 2026. Cuánto es la deducción, hasta qué sueldo llega y cómo recuperar lo retenido."
        : "Employees on the minimum wage pay no income tax in the 2026 Renta. How much the deduction is, up to which salary, and how to get back what was withheld.",
      intro: es
        ? "Para que subir el salario mínimo no haga pagar IRPF a quien lo cobra, la ley añade una deducción en la Renta para los rendimientos del trabajo más bajos. En 2026 se amplió con la subida del salario mínimo."
        : "So that raising the minimum wage does not make those who earn it pay income tax, the law adds a deduction in the Renta for the lowest employment income. In 2026 it grew with the minimum wage.",
      sections: [
        {
          heading: es ? "Cuánto es" : "How much it is",
          paragraphs: [
            es
              ? `${euros(employmentDeduction2026.value.fullMinor)} al año si tus rendimientos íntegros del trabajo no pasan de ${euros(employmentDeduction2026.value.fullUpToMinor)}. Por encima, baja 0,2 € por cada euro de más y desaparece al llegar a ${euros(employmentDeduction2026.value.limitMinor)}.`
              : `${euros(employmentDeduction2026.value.fullMinor)} a year if your gross employment income is no more than ${euros(employmentDeduction2026.value.fullUpToMinor)}. Above that it falls by 0.20 EUR per extra euro and disappears at ${euros(employmentDeduction2026.value.limitMinor)}.`,
            es
              ? `Ejemplo: con 18.000 € brutos, la deducción es ${euros(employmentDeduction2026.value.fullMinor - Math.round(((1_800_000 - employmentDeduction2026.value.fullUpToMinor) * employmentDeduction2026.value.slopeHundredths) / 100))}. Nunca puede ser mayor que el impuesto que corresponde a tu salario.`
              : `Example: with 18,000 EUR gross, the deduction is ${euros(employmentDeduction2026.value.fullMinor - Math.round(((1_800_000 - employmentDeduction2026.value.fullUpToMinor) * employmentDeduction2026.value.slopeHundredths) / 100))}. It can never be more than the tax on your salary.`,
          ],
        },
        {
          heading: es ? "Quién la tiene" : "Who gets it",
          paragraphs: [
            es
              ? `Los asalariados con rendimientos del trabajo por debajo del límite y sin más de ${euros(employmentDeduction2026.value.otherIncomeLimitMinor)} de otras rentas. Si además eres autónomo con un rendimiento neto mayor, no se aplica.`
              : `Employees with employment income below the limit and no more than ${euros(employmentDeduction2026.value.otherIncomeLimitMinor)} of other income. If you are also self-employed with a higher net income, it does not apply.`,
          ],
        },
        {
          heading: es ? "Cómo se recupera" : "How you get it",
          paragraphs: [
            es
              ? "Tu empresa sigue reteniendo IRPF durante el año: la deducción se aplica al presentar la Renta, y lo retenido de más te lo devuelven. Si no presentas la declaración, no lo recuperas, aunque no estés obligado."
              : "Your employer keeps withholding income tax during the year: the deduction applies when you file the Renta, and the over-withholding is paid back. If you do not file, you do not get it back, even if you are not obliged to file.",
          ],
        },
      ],
      limits: es
        ? ["Las cifras son las del ejercicio 2026, que se declara en 2027.", "País Vasco y Navarra tienen sus propias reglas.", "No es asesoramiento fiscal."]
        : ["The figures are those of the 2026 tax year, filed in 2027.", "The Basque Country and Navarre have their own rules.", "This is not tax advice."],
      sources: employmentDeduction2026.sources,
      tool: { href: "/calculadoras/renta", label: es ? "Ver cuánto me devuelven" : "See what I get back" },
    },
  ];
  return importGuidePublished ? [...all, importGuide(locale)] : all;
}

export function guideBySlug(slug: string, locale: UiLocale): Guide | null {
  return guides(locale).find((guide) => guide.slug === slug) ?? null;
}

export { importGuidePublished };

const importSources: RuleSource[] = [
  {
    title: "Modelo 303, ayuda técnica: presentación electrónica mediante formulario web",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/consultas-informaticas/presentacion-declaraciones-ayuda-tecnica/modelo-303.html",
    consultedOn: "2026-12-07",
  },
  {
    title: "Modelo 130, ayuda técnica: presentación electrónica",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/consultas-informaticas/presentacion-declaraciones-ayuda-tecnica/modelo-130/presentacion-electronica-modelo-130.html",
    consultedOn: "2026-12-07",
  },
];

/**
 * How to file Modelo 303 and Modelo 130 with the files NEVIO produces. The steps and button names
 * are those of the tax agency's own help pages on the day in `checkedOn`.
 */
export function importGuide(locale: UiLocale): Guide {
  if (locale === "en") {
    return {
      slug: "presentar-modelo-303-con-fichero",
      title: "How to file Modelo 303 and Modelo 130 with the NEVIO file",
      description: "Step by step: download the file in NEVIO, import it on the tax agency's Sede, validate it and file it yourself.",
      checkedOn: "2026-12-10",
      intro:
        "NEVIO prepares the file of your Modelo 303 and your Modelo 130 in the official format. You import it on the tax agency's Sede, check it and file it with your certificate or Cl@ve. NEVIO files nothing for you.",
      sections: [
        {
          heading: "Before you start",
          paragraphs: [
            "You need an electronic certificate, the electronic DNI or Cl@ve.",
            "In NEVIO, open Taxes, choose the quarter and download the file for the AEAT. Check the boxes on screen first. There is one file per model: the Modelo 303 file and the Modelo 130 file are filed separately.",
            "The Sede accepts a quarter only once it has ended: the fourth quarter from 1 January.",
          ],
        },
        {
          heading: "Modelo 303 (VAT) on the Sede",
          paragraphs: [
            '1. Open "Modelo 303. Ejercicio 2026. Presentación y servicio de ayuda Pre303" and identify yourself.',
            '2. Type your NIF and your name, choose the year and the period, and press "Confirmar".',
            '3. Check your VAT census details and press "Continuar con la presentación del modelo 303".',
            '4. Press "Importar" and choose the file you downloaded from NEVIO.',
            '5. Press "Validar". Warnings do not stop you from filing. Errors must be fixed first.',
            '6. Press "Presentar declaración" and choose the type of return that matches your result. To pay now, get the NRC with "Realizar pago (NRC)".',
            '7. Tick "Conforme" and press "Firmar y Enviar".',
          ],
        },
        {
          heading: "Modelo 130 (income tax payment on account) on the Sede",
          paragraphs: [
            '1. Open "Modelo 130. Ejercicio 2026. Presentación y servicio de ayuda Pre 130" and identify yourself, then press "Aceptar".',
            '2. The Sede offers to import record books. You do not need them: press "Cerrar".',
            '3. Press "Importar" and choose the Modelo 130 file from NEVIO. Anything already typed in the form is replaced.',
            '4. Press "Validar declaración". Use "Ir al Error" to fix errors. Warnings do not stop you from filing. A "Campo actualizado" line only means the Sede wrote the sign of a box itself.',
            '5. Press "Formalizar Ingreso / Devolución" and choose how to pay: direct debit with your IBAN, payment now with the NRC, or acknowledgement of debt.',
            '6. Press "Firmar y enviar", tick "Conforme" and press "Firmar y enviar" again.',
          ],
        },
        {
          heading: "Keep the receipt",
          paragraphs: [
            "The Sede shows a PDF with the receipt number, the secure verification code, the date and time, and a full copy of the return. Keep it.",
          ],
        },
      ],
      limits: [
        "You file. Check each box in the tax agency's form before you sign: a return that has been filed cannot be cancelled.",
        "NEVIO does not choose how you pay and does not know your IBAN.",
        "The button names are those of the tax agency's help on the date shown and may change.",
      ],
      sources: importSources,
      tool: { href: "/taxes", label: "Open my taxes in NEVIO" },
    };
  }
  return {
    slug: "presentar-modelo-303-con-fichero",
    title: "Cómo presentar el Modelo 303 y el Modelo 130 con el fichero de NEVIO",
    description: "Paso a paso: descarga el fichero en NEVIO, impórtalo en la Sede de la Agencia Tributaria, valídalo y preséntalo tú mismo.",
    checkedOn: "2026-12-10",
    intro:
      "NEVIO prepara el fichero de tu Modelo 303 y de tu Modelo 130 en el formato oficial. Tú lo importas en la Sede de la Agencia Tributaria, lo revisas y lo presentas con tu certificado o con Cl@ve. NEVIO no presenta nada por ti.",
    sections: [
      {
        heading: "Antes de empezar",
        paragraphs: [
          "Necesitas un certificado electrónico, el DNI electrónico o Cl@ve.",
          "En NEVIO, abre Impuestos, elige el trimestre y descarga el fichero para la AEAT. Revisa antes las casillas en pantalla. Hay un fichero por modelo: el del Modelo 303 y el del Modelo 130 se presentan por separado.",
          "La Sede solo acepta un trimestre cuando ha terminado: el cuarto trimestre, a partir del 1 de enero.",
        ],
      },
      {
        heading: "Modelo 303 (IVA) en la Sede",
        paragraphs: [
          '1. Entra en "Modelo 303. Ejercicio 2026. Presentación y servicio de ayuda Pre303" e identifícate.',
          '2. Escribe tu NIF y tu nombre, elige el ejercicio y el periodo y pulsa "Confirmar".',
          '3. Revisa tus datos censales y pulsa "Continuar con la presentación del modelo 303".',
          '4. Pulsa "Importar" y elige el fichero que has descargado de NEVIO.',
          '5. Pulsa "Validar". Los avisos no impiden presentar. Los errores hay que corregirlos antes de seguir.',
          '6. Pulsa "Presentar declaración" y elige el tipo de declaración que corresponde a tu resultado. Si pagas en el momento, obtén el NRC con "Realizar pago (NRC)".',
          '7. Marca "Conforme" y pulsa "Firmar y Enviar".',
        ],
      },
      {
        heading: "Modelo 130 (pago fraccionado del IRPF) en la Sede",
        paragraphs: [
          '1. Entra en "Modelo 130. Ejercicio 2026. Presentación y servicio de ayuda Pre 130", identifícate y pulsa "Aceptar".',
          '2. La Sede te ofrece importar libros registro. No los necesitas: pulsa "Cerrar".',
          '3. Pulsa "Importar" y elige el fichero del Modelo 130 de NEVIO. Lo que hubiera escrito en el formulario se sustituye.',
          '4. Pulsa "Validar declaración". Con "Ir al Error" corriges los errores. Los avisos no impiden presentar. Una línea "Campo actualizado" solo indica que la Sede ha puesto ella misma el signo de una casilla.',
          '5. Pulsa "Formalizar Ingreso / Devolución" y elige cómo pagar: domiciliación con tu IBAN, pago en el momento con el NRC o reconocimiento de deuda.',
          '6. Pulsa "Firmar y enviar", marca "Conforme" y vuelve a pulsar "Firmar y enviar".',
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
    sources: importSources,
    tool: { href: "/taxes", label: "Abrir mis impuestos en NEVIO" },
  };
}

/** True when a /guias/ path leads to a published guide or article. */
export function guidePathExists(href: string, articleSlugs: readonly string[]): boolean {
  if (!href.startsWith("/guias/")) return true;
  const slug = href.slice("/guias/".length);
  return guides("es").some((guide) => guide.slug === slug) || articleSlugs.includes(slug);
}
