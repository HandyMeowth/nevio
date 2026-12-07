import type { Opportunity, OpportunityId, OpportunityStatus } from "@/features/savings/opportunities";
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
};

const n = (item: Opportunity, key: string) => Number(item.figures[key] ?? 0);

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
      "missing-expenses": {
        title: "Expenses that do not show up",
        body: (item, f) =>
          `There is no business movement in: ${(item.missingCategories ?? []).map(f.category).join(", ")}. If you pay them for your work, they are deductible with their invoice.${n(item, "perHundredMinor") > 0 ? ` Each 100 EUR of expense saves you about ${f.money(n(item, "perHundredMinor"))} of income tax.` : ""} Working from home, utilities count at 30% of the share of the home you use.`,
      },
    },
  },
};
