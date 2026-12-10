import type { Opportunity, OpportunityId, OpportunityStatus } from "@/features/savings/opportunities";
import { communities } from "@/features/taxes/communities";
import type { UiLocale } from "@/lib/i18n/locale";

type Fmt = { money: (minor: number) => string; date: (iso: string) => string; category: (id: string) => string };

export type SavingsText = {
  eyebrow: string;
  title: string;
  intro: string;
  banner: string;
  totalLabel: string;
  totalNote: string;
  none: string;
  noActivity: string;
  status: Record<OpportunityStatus, string>;
  perYear: string;
  noFigure: string;
  open: string;
  sources: string;
  disclaimer: string;
  items: Record<OpportunityId, { title: string; body: (item: Opportunity, f: Fmt) => string }>;
  shortcut: string;
  noCommunity: string;
  glanceCta: string;
  glanceOthers: (count: number) => string;
};

const n = (item: Opportunity, key: string) => Number(item.figures[key] ?? 0);
const communityName = (item: Opportunity) => communities.find((c) => c.id === item.figures.community)?.name ?? String(item.figures.community);

export const savingsText: Record<UiLocale, SavingsText> = {
  es: {
    eyebrow: "Ahorros posibles",
    title: "Lo que podrías pagar de menos",
    intro: "NEVIO repasa tus cifras del año y te enseña cada ahorro que permite la ley, con su regla oficial. La decisión es tuya.",
    banner: "Estimaciones con tus movimientos del año y las reglas de 2026. No son asesoramiento fiscal.",
    totalLabel: "Ahorro posible estimado este año",
    totalNote: "Suma de los ahorros con cifra que aún no aplicas. Los que dependen de una condición que NEVIO no puede comprobar llevan la etiqueta Compruébalo.",
    none: "NEVIO no ve ningún ahorro más en tus cifras de este año.",
    noActivity: "Marca tus movimientos de actividad para que NEVIO pueda calcular tus ahorros.",
    status: { applied: "Ya aplicado", possible: "Disponible", check: "Compruébalo" },
    perYear: "al año",
    noFigure: "Sin cifra",
    open: "Ver",
    sources: "Fuentes",
    disclaimer: "Cada ahorro se calcula con la misma estimación de la Renta que el resto de NEVIO, con tu comunidad y suponiendo que declaras de forma individual. No incluye deducciones ni rentas que NEVIO no conoce.",
    shortcut: "Lo que podrías pagar de menos",
    noCommunity: "No has indicado tu comunidad autónoma: NEVIO calcula con la escala de Madrid. Indícala en Ajustes para afinar.",
    glanceCta: "Ver cómo pagar menos",
    glanceOthers: (count) => (count === 1 ? "y 1 punto más que comprobar" : `y ${count} puntos más que comprobar`),
    items: {
      "simplified-modality": {
        title: "Estimación directa simplificada",
        body: (item, f) =>
          item.status === "applied"
            ? `Ya la usas: restas un ${n(item, "percent")} % de tu rendimiento, hasta ${f.money(n(item, "capMinor"))} al año, como gastos de difícil justificación, sin tickets.`
            : item.status === "possible"
              ? `Has indicado estimación directa normal. En la simplificada restarías un ${n(item, "percent")} % de tu rendimiento, hasta ${f.money(n(item, "capMinor"))} al año, sin tickets. El cambio se pide con el modelo 036, en diciembre, para el año siguiente.`
              : `No has indicado tu modalidad. Si estás en la simplificada, la más habitual, restas un ${n(item, "percent")} % de tu rendimiento, hasta ${f.money(n(item, "capMinor"))} al año. Indícalo en Ajustes.`,
      },
      "pension-plan": {
        title: "Un plan de pensiones de autónomos (PPES)",
        body: (item, f) =>
          `Aportar ${f.money(n(item, "contributionMinor"))} este año, lo máximo que puedes deducir con tu rendimiento, baja tu base del IRPF en esa cantidad. Tienes hasta el 31 de diciembre. El dinero queda ahorrado para tu jubilación.`,
      },
      "new-activity-reduction": {
        title: "Reducción del 20 % por inicio de actividad",
        body: (item, f) =>
          `Te diste de alta el ${f.date(String(item.figures.start))}. En el primer año con rendimiento positivo y en el siguiente puedes reducirlo un ${n(item, "percent")} %, aquí ${f.money(n(item, "reductionMinor"))}. Solo si no ejerciste otra actividad el año anterior. Se marca en la Renta: Hacienda no lo aplica sola.`,
      },
      "reduced-contribution": {
        title: "Cuota reducida de autónomo",
        body: (item, f) =>
          item.status === "applied"
            ? `Tus pagos a la Seguridad Social están en la cuota reducida de ${f.money(n(item, "monthlyMinor"))} al mes. Dura hasta el ${f.date(String(item.figures.endsOn))}.`
            : `Los primeros 12 meses de alta, la cuota puede ser de ${f.money(n(item, "monthlyMinor"))} al mes, hasta el ${f.date(String(item.figures.endsOn))} en tu caso. ${n(item, "paidMinor") > 0 ? `Pagas de media ${f.money(n(item, "paidMinor"))} al mes. ` : ""}Se pide al darse de alta: compruébalo con la Seguridad Social.`,
      },
      "multi-activity-refund": {
        title: "Devolución por pluriactividad",
        body: (item, f) =>
          `Si cotizas a la vez como asalariado y como autónomo y la suma pasa de ${f.money(n(item, "thresholdMinor"))} al año, la Seguridad Social te devuelve el ${n(item, "percent")} % del exceso. NEVIO no conoce lo que cotiza tu empresa: compruébalo en tus nóminas.`,
      },
      maternity: {
        title: "Deducción por maternidad",
        body: (item, f) =>
          `Tienes ${n(item, "children")} ${n(item, "children") === 1 ? "hijo menor" : "hijos menores"} de tres años. La madre que trabaja, también como autónoma, puede deducir hasta ${f.money(n(item, "perChildMinor"))} al año por cada uno, y hasta ${f.money(n(item, "childcareMinor"))} más si paga guardería. Se resta del resultado de la Renta, aunque salga a devolver, o se cobra cada mes con el modelo 140.`,
      },
      "large-family": {
        title: "Deducción por familia numerosa",
        body: (item, f) =>
          `Has declarado ${n(item, "children")} hijos. Con el título de familia numerosa ${n(item, "special") ? "de categoría especial" : "general"}, la deducción estatal llega a ${f.money(item.savingMinor ?? 0)} al año. Se resta del resultado de la Renta, aunque salga a devolver.`,
      },
      "disability-dependants": {
        title: "Deducción por personas con discapacidad a cargo",
        body: (item, f) =>
          `Has declarado ${n(item, "people")} ${n(item, "people") === 1 ? "persona" : "personas"} con discapacidad a tu cargo. La deducción estatal es de hasta ${f.money(n(item, "perPersonMinor"))} al año por cada una, si da derecho al mínimo por descendiente o ascendiente.`,
      },
      "regional-self-employment": {
        title: "Madrid: deducción por autoempleo de menores de 35 años",
        body: (item, f) =>
          `Te diste de alta este año y tienes menos de 35. La Comunidad de Madrid deduce ${f.money(n(item, "amountMinor"))} en la Renta del año del alta, si es tu primera alta como autónomo, trabajas sobre todo en Madrid y sigues de alta al menos un año. Importe de la Renta 2025.`,
      },
      "regional-rent": {
        title: "Deducción autonómica por alquiler",
        body: (item, f) =>
          `Has pagado ${f.money(n(item, "rentMinor"))} de alquiler de tu vivienda este año. ${communityName(item)} deduce el ${n(item, "percent")} %, hasta ${f.money(n(item, "maxMinor"))}, ${rentConditionEs(item)}. Importes de la Renta 2025.`,
      },
      "regional-birth": {
        title: "Deducción autonómica por nacimiento",
        body: (item, f) =>
          `Has declarado ${n(item, "children")} ${n(item, "children") === 1 ? "hijo nacido" : "hijos nacidos"} este año. ${communityName(item)} deduce ${f.money(n(item, "perChildMinor"))} por cada uno${item.figures.community === "MD" ? ", este año y los dos siguientes, con límites de renta" : " en la declaración individual de cada progenitor"}. Importe de la Renta 2025.`,
      },
      "regional-deductions": {
        title: "Deducciones de tu comunidad",
        body: (item) =>
          `${communityName(item)} tiene sus propias deducciones en la Renta: alquiler, nacimiento, guardería, estudios y otras. NEVIO no las aplica en sus estimaciones. Revisa la lista oficial de la Agencia Tributaria en Fuentes.`,
      },
      "missing-expenses-vat": {
        title: "IVA de gastos que no aparecen",
        body: (item, f) =>
          `No hay ningún movimiento de actividad en: ${(item.missingCategories ?? []).map(f.category).join(", ")}. Si los pagas para tu trabajo y tienes la factura completa, su IVA es deducible en tu Modelo 303.`,
      },
      "missing-expenses": {
        title: "Gastos que no aparecen",
        body: (item, f) =>
          `No hay ningún movimiento de actividad en: ${(item.missingCategories ?? []).map(f.category).join(", ")}. Si los pagas para tu trabajo, son deducibles con su factura.${n(item, "perHundredMinor") > 0 ? ` Cada 100 € de gasto te ahorran unos ${f.money(n(item, "perHundredMinor"))} de IRPF.` : ""} Trabajando desde casa, los suministros cuentan al 30 % de la parte de la vivienda que usas.`,
      },
    },
  },
  en: {
    eyebrow: "Possible savings",
    title: "What you could pay less",
    intro: "NEVIO goes through your figures for the year and shows each saving the law allows, with its official rule. The decision is yours.",
    banner: "Estimates from your movements of the year and the 2026 rules. Not tax advice.",
    totalLabel: "Estimated possible saving this year",
    totalNote: "The sum of the savings with a figure that you do not use yet. Those that depend on a condition NEVIO cannot check are labelled Check it.",
    none: "NEVIO sees no other saving in your figures for this year.",
    noActivity: "Mark your business movements so that NEVIO can work out your savings.",
    status: { applied: "Already applied", possible: "Available", check: "Check it" },
    perYear: "a year",
    noFigure: "No figure",
    open: "Open",
    sources: "Sources",
    disclaimer: "Each saving uses the same income tax estimate as the rest of NEVIO, with your community and assuming you file on your own. It leaves out tax credits and income NEVIO does not know.",
    shortcut: "What you could pay less",
    noCommunity: "You have not set your community: NEVIO uses the Madrid scale. Set it in Settings to refine the figures.",
    glanceCta: "See how to pay less",
    glanceOthers: (count) => (count === 1 ? "and 1 more point to check" : `and ${count} more points to check`),
    items: {
      "simplified-modality": {
        title: "Simplified direct estimation",
        body: (item, f) =>
          item.status === "applied"
            ? `You already use it: you take ${n(item, "percent")}% off your net income, up to ${f.money(n(item, "capMinor"))} a year, for hard-to-document expenses, with no receipts.`
            : item.status === "possible"
              ? `You said you use normal direct estimation. The simplified one takes ${n(item, "percent")}% off your net income, up to ${f.money(n(item, "capMinor"))} a year, with no receipts. You switch with form 036, in December, for the next year.`
              : `You have not said which modality you use. In the simplified one, the usual one, you take ${n(item, "percent")}% off your net income, up to ${f.money(n(item, "capMinor"))} a year. Set it in Settings.`,
      },
      "pension-plan": {
        title: "A self-employed pension plan (PPES)",
        body: (item, f) =>
          `Paying ${f.money(n(item, "contributionMinor"))} in this year, the most you can deduct with your net income, lowers your income tax base by that amount. You have until 31 December. The money stays saved for your retirement.`,
      },
      "new-activity-reduction": {
        title: "20% reduction for a new activity",
        body: (item, f) =>
          `You registered on ${f.date(String(item.figures.start))}. In the first year with a positive net income and the next one, you can reduce it by ${n(item, "percent")}%, here ${f.money(n(item, "reductionMinor"))}. Only if you had no other activity the year before. You tick it in the income tax return: the tax agency does not apply it for you.`,
      },
      "reduced-contribution": {
        title: "Reduced self-employed contribution",
        body: (item, f) =>
          item.status === "applied"
            ? `Your Social Security payments are at the reduced ${f.money(n(item, "monthlyMinor"))} a month. It lasts until ${f.date(String(item.figures.endsOn))}.`
            : `In the first 12 months, the contribution can be ${f.money(n(item, "monthlyMinor"))} a month, until ${f.date(String(item.figures.endsOn))} in your case. ${n(item, "paidMinor") > 0 ? `You pay ${f.money(n(item, "paidMinor"))} a month on average. ` : ""}It is asked for when you register: check with the Social Security.`,
      },
      "multi-activity-refund": {
        title: "Refund for multiple activities",
        body: (item, f) =>
          `If you contribute both as an employee and as self-employed and the total passes ${f.money(n(item, "thresholdMinor"))} a year, the Social Security refunds ${n(item, "percent")}% of the excess. NEVIO does not know what your employer pays: check your payslips.`,
      },
      maternity: {
        title: "Maternity tax credit",
        body: (item, f) =>
          `You have ${n(item, "children")} ${n(item, "children") === 1 ? "child" : "children"} under three. A working mother, self-employed included, can deduct up to ${f.money(n(item, "perChildMinor"))} a year for each, and up to ${f.money(n(item, "childcareMinor"))} more for nursery fees. It comes off the result of the return, even when it is a refund, or is paid monthly with form 140.`,
      },
      "large-family": {
        title: "Large family tax credit",
        body: (item, f) =>
          `You declared ${n(item, "children")} children. With the ${n(item, "special") ? "special" : "general"} large family certificate, the state credit reaches ${f.money(item.savingMinor ?? 0)} a year. It comes off the result of the return, even when it is a refund.`,
      },
      "disability-dependants": {
        title: "Credit for dependants with a disability",
        body: (item, f) =>
          `You declared ${n(item, "people")} ${n(item, "people") === 1 ? "dependant" : "dependants"} with a disability. The state credit is up to ${f.money(n(item, "perPersonMinor"))} a year for each, when they give right to the allowance for descendants or ascendants.`,
      },
      "regional-self-employment": {
        title: "Madrid: credit for self-employed people under 35",
        body: (item, f) =>
          `You registered this year and are under 35. The Community of Madrid deducts ${f.money(n(item, "amountMinor"))} in the return of the year you register, if it is your first registration, you work mainly in Madrid and you stay registered for at least a year. Amount of the 2025 return.`,
      },
      "regional-rent": {
        title: "Regional rent credit",
        body: (item, f) =>
          `You paid ${f.money(n(item, "rentMinor"))} in rent for your home this year. ${communityName(item)} deducts ${n(item, "percent")}%, up to ${f.money(n(item, "maxMinor"))}, ${rentConditionEn(item)}. Amounts of the 2025 return.`,
      },
      "regional-birth": {
        title: "Regional birth credit",
        body: (item, f) =>
          `You declared ${n(item, "children")} ${n(item, "children") === 1 ? "child" : "children"} born this year. ${communityName(item)} deducts ${f.money(n(item, "perChildMinor"))} for each${item.figures.community === "MD" ? ", this year and the next two, within income limits" : " on each parent's individual return"}. Amount of the 2025 return.`,
      },
      "regional-deductions": {
        title: "Your community's tax credits",
        body: (item) =>
          `${communityName(item)} has its own income tax credits: rent, birth, nursery, studies and others. NEVIO does not apply them in its estimates. Check the tax agency's official list under Sources.`,
      },
      "missing-expenses-vat": {
        title: "VAT on expenses that do not show up",
        body: (item, f) =>
          `There is no business movement in: ${(item.missingCategories ?? []).map(f.category).join(", ")}. If you pay them for your work and hold the full invoice, their VAT is deductible in your Modelo 303.`,
      },
      "missing-expenses": {
        title: "Expenses that do not show up",
        body: (item, f) =>
          `There is no business movement in: ${(item.missingCategories ?? []).map(f.category).join(", ")}. If you pay them for your work, they are deductible with their invoice.${n(item, "perHundredMinor") > 0 ? ` Each 100 EUR of expense saves you about ${f.money(n(item, "perHundredMinor"))} of income tax.` : ""} Working from home, utilities count at 30% of the share of the home you use.`,
      },
    },
  },
};

/** The conditions of each community's rent credit, in a few words. */
function rentConditionEs(item: Opportunity): string {
  const age = n(item, "ageLimit");
  switch (item.figures.community) {
    case "MD":
      return `si tienes menos de ${age} años, el alquiler supera el 20 % de tu base y la fianza está depositada en la Agencia de Vivienda Social`;
    case "VC":
      return "si el contrato es de un año o más, pagas por transferencia o tarjeta y tu base no pasa de 30.000 € (el tope baja desde 27.000 €); el porcentaje sube a 25 % a los 35 años o menos";
    case "AN":
      return `si tienes menos de ${age} años (o 65 o más, o una discapacidad) y tu base no pasa de 25.000 €; indica el NIF del casero`;
    case "GA":
      return `si tienes ${age} años o menos, tu base no pasa de 22.000 € y la fianza está depositada en el Instituto Galego da Vivenda e Solo`;
    default:
      return `si tienes ${age} años o menos (o estás en otro de los casos de la ley) y tu base no pasa de 30.000 €`;
  }
}

function rentConditionEn(item: Opportunity): string {
  const age = n(item, "ageLimit");
  switch (item.figures.community) {
    case "MD":
      return `if you are under ${age}, the rent is more than 20% of your taxable base and the deposit is lodged with the Social Housing Agency`;
    case "VC":
      return "if the lease is for a year or more, you pay by transfer or card and your base is not over 30,000 EUR (the cap falls from 27,000 EUR); the rate rises to 25% at 35 or under";
    case "AN":
      return `if you are under ${age} (or 65 or over, or have a disability) and your base is not over 25,000 EUR; give the landlord's tax id`;
    case "GA":
      return `if you are ${age} or under, your base is not over 22,000 EUR and the deposit is lodged with the Galician housing institute`;
    default:
      return `if you are ${age} or under (or in another case the law lists) and your base is not over 30,000 EUR`;
  }
}
