import type { CreditAmount, CreditCategory, CreditFigure } from "@/features/taxes/regional-credits";
import type { UiLocale } from "@/lib/i18n/locale";

type Money = (minor: number) => string;

export type RegionalCreditsText = {
  title: (community: string) => string;
  intro: (count: number, manualYear: number) => string;
  withFigure: string;
  categories: Record<CreditCategory, string>;
  status: Record<CreditFigure["status"], string>;
  upTo: (amount: string) => string;
  noFigure: string;
  excluded: string;
  howLabel: string;
  how: (amount: CreditAmount, money: Money) => string;
  source: string;
  next: string;
};

const percentEs = (value: number) => String(value).replace(".", ",");

export const regionalCreditsText: Record<UiLocale, RegionalCreditsText> = {
  es: {
    title: (community) => `Todas las deducciones de ${community}`,
    intro: (count, manualYear) =>
      `Las ${count} deducciones que publica la Agencia Tributaria para tu comunidad, con los importes de la Renta ${manualYear}. NEVIO pone cifra a las que puede calcular con tus datos. Las demás dependen de algo que solo tú sabes.`,
    withFigure: "Con cifra, según tus datos",
    categories: {
      family: "Familia",
      housing: "Vivienda",
      education: "Estudios",
      donations: "Donativos",
      investment: "Inversión",
      other: "Otras",
    },
    status: { amount: "Calculada", check: "Compruébalo", excluded: "No te corresponde" },
    upTo: (amount) => `hasta ${amount}`,
    noFigure: "Sin cifra",
    excluded: "Tu base, menos el mínimo personal y familiar, supera el límite de renta de esta deducción.",
    howLabel: "Cómo se calcula",
    how: (amount, money) => {
      if (amount.kind === "fixed") {
        return amount.per === "newborn" ? `${money(amount.amountMinor)} por cada menor nacido, adoptado o acogido en el año.` : `${money(amount.amountMinor)}.`;
      }
      if (amount.kind === "full") {
        return `El importe de ${amount.of.es}.`;
      }
      if (amount.kind === "formula") {
        return `${amount.text.es}.`;
      }
      const parts = [`${percentEs(amount.percent)} % de ${amount.of.es}`];
      if (amount.basisMaxMinor !== undefined) parts.push(`sobre ${money(amount.basisMaxMinor)} como máximo`);
      if (amount.maxMinor !== undefined) parts.push(`hasta ${money(amount.maxMinor)} al año`);
      if (amount.quotaLimitPercent !== undefined) parts.push(`con el límite del ${percentEs(amount.quotaLimitPercent)} % de tu cuota autonómica`);
      return `${parts.join(", ")}.`;
    },
    source: "Página oficial",
    next: "Suma las que te correspondan y escribe el total en «Deducciones de tu comunidad autónoma», en Impuestos.",
  },
  en: {
    title: (community) => `Every credit of ${community}`,
    intro: (count, manualYear) =>
      `The ${count} credits the Agencia Tributaria publishes for your community, with the amounts of the ${manualYear} return. NEVIO puts a figure on the ones it can work out from your data. The rest depend on something only you know.`,
    withFigure: "With a figure, from your data",
    categories: {
      family: "Family",
      housing: "Housing",
      education: "Studies",
      donations: "Gifts",
      investment: "Investment",
      other: "Other",
    },
    status: { amount: "Worked out", check: "Check it", excluded: "Not for you" },
    upTo: (amount) => `up to ${amount}`,
    noFigure: "No figure",
    excluded: "Your base, less the personal and family allowance, is over this credit's income limit.",
    howLabel: "How it is worked out",
    how: (amount, money) => {
      if (amount.kind === "fixed") {
        return amount.per === "newborn" ? `${money(amount.amountMinor)} for each child born, adopted or fostered in the year.` : `${money(amount.amountMinor)}.`;
      }
      if (amount.kind === "full") {
        return `The amount of ${amount.of.en}.`;
      }
      if (amount.kind === "formula") {
        return `${amount.text.en}.`;
      }
      const parts = [`${amount.percent}% of ${amount.of.en}`];
      if (amount.basisMaxMinor !== undefined) parts.push(`on ${money(amount.basisMaxMinor)} at most`);
      if (amount.maxMinor !== undefined) parts.push(`up to ${money(amount.maxMinor)} a year`);
      if (amount.quotaLimitPercent !== undefined) parts.push(`capped at ${amount.quotaLimitPercent}% of the community's tax`);
      return `${parts.join(", ")}.`;
    },
    source: "Official page",
    next: "Add up the ones that apply to you and type the total under “Your community's own credits”, in Taxes.",
  },
};
