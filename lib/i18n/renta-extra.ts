import type { UiLocale } from "@/lib/i18n/locale";

/** Labels of the Renta form added in December 2026: rental income, credits, the spouse. */
export const rentaExtraText: Record<
  UiLocale,
  {
    groups: { payments: string; employment: string; savings: string; rental: string; credits: string; spouse: string };
    spouseHint: string;
    rentalNet: string;
    rentalNetHint: string;
    donations: string;
    donationsHint: string;
    donationsRecurring: string;
    familyCredits: string;
    familyCreditsHint: string;
    regionalCredits: string;
    regionalCreditsHint: string;
    savingsLink: string;
    spouseGeneral: string;
    spouseGeneralHint: string;
    spouseSavings: string;
    spouseWithholdings: string;
    creditsLine: string;
    employmentGross: string;
    employmentGrossHint: string;
    employmentDeductionLine: string;
    joint: { title: string; individual: string; jointLabel: string; better: (amount: string) => string; worse: (amount: string) => string; same: string; note: string };
  }
> = {
  es: {
    groups: { payments: "Pagos a cuenta", employment: "Trabajo por cuenta ajena", savings: "Ahorro e inversiones", rental: "Alquiler de un inmueble", credits: "Deducciones", spouse: "Tu cónyuge (para comparar con la conjunta)" },
    spouseHint: "Solo si estás casado o casada. NEVIO compara dos declaraciones individuales con una conjunta y te dice cuál sale más barata.",
    rentalNet: "Rendimiento neto reducido del alquiler",
    rentalNetHint: "Puede ser negativo. Calcúlalo justo debajo.",
    donations: "Donativos a ONG y fundaciones en 2026",
    donationsHint: "A entidades de la Ley 49/2002: te envían el certificado a principios de año.",
    donationsRecurring: "Llevo tres años donando a la misma entidad igual o más",
    familyCredits: "Deducciones familiares del Estado",
    familyCreditsHint: "Maternidad, familia numerosa o personas con discapacidad a cargo, si cumples las condiciones.",
    regionalCredits: "Deducciones de tu comunidad autónoma",
    regionalCreditsHint: "Alquiler de vivienda, nacimiento, autoempleo joven… si cumples las condiciones.",
    savingsLink: "Ver los importes en Posibles ahorros",
    spouseGeneral: "Base imponible general de tu cónyuge",
    spouseGeneralHint: "Sus rendimientos netos de trabajo, actividad y alquiler. Su Renta del año pasado la muestra como base imponible general, como referencia.",
    spouseSavings: "Base del ahorro de tu cónyuge",
    spouseWithholdings: "Retenciones de tu cónyuge",
    creditsLine: "Deducciones aplicadas",
    employmentGross: "Salario bruto (íntegros del trabajo)",
    employmentGrossHint: "Del mismo certificado. Con menos de 20.048,45 € da derecho a una deducción de hasta 590,89 €.",
    employmentDeductionLine: "Deducción por rendimientos del trabajo",
    joint: {
      title: "¿Individual o conjunta?",
      individual: "Dos declaraciones individuales",
      jointLabel: "Una declaración conjunta",
      better: (amount) => `La conjunta os ahorra ${amount}.`,
      worse: (amount) => `Mejor por separado: la conjunta os costaría ${amount} más.`,
      same: "Os sale igual de las dos formas.",
      note: "Cuota de los dos tras deducciones, antes de retenciones y pagos a cuenta, que son los mismos en ambos casos. Orientativo.",
    },
  },
  en: {
    groups: { payments: "Payments on account", employment: "Employment", savings: "Savings and investments", rental: "Renting out a property", credits: "Tax credits", spouse: "Your spouse (to compare with a joint return)" },
    spouseHint: "Only if you are married. NEVIO compares two individual returns with one joint return and tells you which costs less.",
    rentalNet: "Reduced net rental income",
    rentalNetHint: "It can be negative. Work it out just below.",
    donations: "Donations to charities and foundations in 2026",
    donationsHint: "To entities under Ley 49/2002: they send you the certificate early in the year.",
    donationsRecurring: "I have given at least as much to the same entity for three years",
    familyCredits: "State family credits",
    familyCreditsHint: "Maternity, large family or disabled dependants, if you meet the conditions.",
    regionalCredits: "Your community's own credits",
    regionalCreditsHint: "Home rent, birth, young self-employment… if you meet the conditions.",
    savingsLink: "See the amounts in Possible savings",
    spouseGeneral: "Your spouse's general taxable base",
    spouseGeneralHint: "Their net income from work, activity and rent. Last year's return shows it as the general taxable base, as a guide.",
    spouseSavings: "Your spouse's savings base",
    spouseWithholdings: "Your spouse's withholdings",
    creditsLine: "Tax credits applied",
    employmentGross: "Gross salary (íntegros del trabajo)",
    employmentGrossHint: "From the same certificate. Under 20,048.45 EUR it gives a deduction of up to 590.89 EUR.",
    employmentDeductionLine: "Deduction for employment income",
    joint: {
      title: "Individual or joint?",
      individual: "Two individual returns",
      jointLabel: "One joint return",
      better: (amount) => `Filing jointly saves you ${amount}.`,
      worse: (amount) => `Better apart: a joint return would cost ${amount} more.`,
      same: "It comes to the same either way.",
      note: "Both taxes after credits, before withholdings and payments on account, which are the same either way. A guide.",
    },
  },
};
