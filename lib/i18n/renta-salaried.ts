import type { UiLocale } from "@/lib/i18n/locale";

export const rentaSalariedText: Record<
  UiLocale,
  {
    community: string;
    foral: string;
    gross: string;
    grossHint: string;
    social: string;
    socialHint: string;
    withheld: string;
    withheldHint: string;
    payers: string;
    onePayer: string;
    severalPayers: string;
    second: string;
    secondHint: string;
    birthYear: string;
    children: string;
    childrenHint: string;
    underThree: string;
    shared: string;
    empty: string;
    refund: string;
    pay: string;
    zero: string;
    lines: { gross: string; social: string; flat: string; reduction: string; base: string; quota: string; deduction: string; tax: string; withheld: string };
    obliged: (limit: string) => string;
    notObligedRefund: (limit: string) => string;
    notObliged: (limit: string) => string;
    ctaTitle: string;
    ctaBody: string;
    ctaButton: string;
    selfEmployed: string;
    selfEmployedLink: string;
    more: string;
    regional: string;
    regionalHint: string;
    family: string;
    familyHint: string;
    donations: string;
    donationsHint: string;
    married: string;
    spouseGross: string;
    spouseSocial: string;
    spouseWithheld: string;
    creditsLine: string;
    jointTitle: string;
    jointLine: (individual: string, joint: string) => string;
    jointBetter: string;
    individualBetter: string;
    sameBoth: string;
    jointNote: string;
    outcome: (minor: number, amount: string) => string;
  }
> = {
  en: {
    community: "Region where you lived in 2026",
    foral: "The Basque Country and Navarre have their own tax and are not covered.",
    gross: "Gross salary for 2026 (íntegros del trabajo)",
    grossHint: "On your withholding certificate, or the sum of your payslips. Every employer together.",
    social: "Your Social Security contributions",
    socialHint: "Same certificate: the employee's share, usually around 6.5% of gross.",
    withheld: "Income tax withheld (retenciones)",
    withheldHint: "The IRPF already taken from your payslips during the year.",
    payers: "Employers in 2026",
    onePayer: "One",
    severalPayers: "More than one",
    second: "Paid by the second and other employers",
    secondHint: "Together, by size: everyone except the one who paid the most.",
    birthYear: "Year of birth",
    children: "Children under 25 living with you",
    childrenHint: "With no income above 8,000 EUR a year.",
    underThree: "Of them, under 3 on 31 December",
    shared: "The other parent also claims them",
    empty: "Enter your gross salary to see the result.",
    refund: "Hacienda gives you back",
    pay: "You pay",
    zero: "Neither to pay nor to get back",
    lines: {
      gross: "Gross salary",
      social: "Social Security",
      flat: "Other expenses (flat amount)",
      reduction: "Reduction for employment income",
      base: "Taxable base",
      quota: "Tax (state and region, after your personal allowance)",
      deduction: "Deduction for low employment income",
      tax: "Tax for the year",
      withheld: "Already withheld",
    },
    obliged: (limit) => `You have to file: your salary is above ${limit}.`,
    notObligedRefund: (limit) => `You do not have to file (limit ${limit}), but you should: it is the only way to get the money back.`,
    notObliged: (limit) => `You do not have to file: your salary is under ${limit}.`,
    ctaTitle: "Keep your figures for the campaign",
    ctaBody: "Create a free account: your figures go with you (kept in this browser until then), NEVIO tells you when the campaign opens in spring 2027 and walks you through Renta Web.",
    ctaButton: "Create my free account",
    selfEmployed: "Also self-employed, or about to be? NEVIO adds your activity, your quarters and your contribution.",
    selfEmployedLink: "See how",
    more: "More: regional credits, family, donations, joint return",
    regional: "Regional credits you meet",
    regionalHint: "The amount of your region's own credits (rent, childcare, studies…). Check the conditions in the AEAT manual.",
    family: "State family credits",
    familyHint: "Maternity, large family or disabled dependants, per year.",
    donations: "Donations to NGOs and foundations",
    donationsHint: "The amount you gave. The credit is worked out for you.",
    married: "I am married: compare with a joint return",
    spouseGross: "Spouse's gross salary",
    spouseSocial: "Spouse's Social Security",
    spouseWithheld: "Spouse's withholdings",
    creditsLine: "Credits",
    jointTitle: "Individual or joint",
    jointLine: (individual, joint) => `Two individual returns: ${individual}. One joint return: ${joint}.`,
    jointBetter: "The joint return comes out better for you.",
    individualBetter: "Two individual returns come out better for you.",
    sameBoth: "Both options give the same result.",
    outcome: (minor, amount) => (minor < 0 ? `${amount} back` : minor > 0 ? `${amount} to pay` : "nothing to pay"),
    jointNote: "The joint figure leaves out the deduction for low salaries: the individual one may be better than it looks here.",
  },
  es: {
    community: "Comunidad donde viviste en 2026",
    foral: "País Vasco y Navarra tienen su propio impuesto y no están incluidos.",
    gross: "Salario bruto de 2026 (íntegros del trabajo)",
    grossHint: "En tu certificado de retenciones o sumando tus nóminas. Todos los pagadores juntos.",
    social: "Tus cotizaciones a la Seguridad Social",
    socialHint: "En el mismo certificado: la parte del trabajador, suele rondar el 6,5 % del bruto.",
    withheld: "Retenciones de IRPF",
    withheldHint: "El IRPF que ya te quitaron en las nóminas durante el año.",
    payers: "Pagadores en 2026",
    onePayer: "Uno",
    severalPayers: "Más de uno",
    second: "Cobrado del segundo y demás pagadores",
    secondHint: "Juntos, por orden de cuantía: todos menos el que más te pagó.",
    birthYear: "Año de nacimiento",
    children: "Hijos menores de 25 que viven contigo",
    childrenHint: "Sin rentas de más de 8.000 € al año.",
    underThree: "De ellos, menores de 3 años a 31 de diciembre",
    shared: "El otro progenitor también los declara",
    empty: "Escribe tu salario bruto para ver el resultado.",
    refund: "Hacienda te devuelve",
    pay: "Te sale a pagar",
    zero: "Ni a pagar ni a devolver",
    lines: {
      gross: "Salario bruto",
      social: "Seguridad Social",
      flat: "Otros gastos (importe fijo)",
      reduction: "Reducción por rendimientos del trabajo",
      base: "Base imponible",
      quota: "Cuota (estatal y autonómica, tras tu mínimo personal)",
      deduction: "Deducción por obtención de rendimientos del trabajo",
      tax: "Impuesto del año",
      withheld: "Ya retenido",
    },
    obliged: (limit) => `Estás obligado a declarar: tu salario pasa de ${limit}.`,
    notObligedRefund: (limit) => `No estás obligado a declarar (límite ${limit}), pero te conviene: es la única forma de recuperar ese dinero.`,
    notObliged: (limit) => `No estás obligado a declarar: tu salario no pasa de ${limit}.`,
    ctaTitle: "Guarda tus cifras para la campaña",
    ctaBody: "Crea tu cuenta gratis: tus cifras pasan a tu cuenta (se quedan en este navegador hasta entonces) NEVIO te avisa cuando empiece la campaña en la primavera de 2027 y te guía en Renta Web.",
    ctaButton: "Crear mi cuenta gratis",
    selfEmployed: "¿También eres autónomo, o vas a serlo? NEVIO suma tu actividad, tus trimestres y tu cuota.",
    selfEmployedLink: "Ver cómo",
    more: "Más: deducciones autonómicas, familia, donativos, conjunta",
    regional: "Deducciones autonómicas que cumples",
    regionalHint: "El importe de las deducciones propias de tu comunidad (alquiler, guardería, estudios…). Revisa los requisitos en el manual de la AEAT.",
    family: "Deducciones familiares del Estado",
    familyHint: "Maternidad, familia numerosa o personas con discapacidad a cargo, al año.",
    donations: "Donativos a ONG y fundaciones",
    donationsHint: "Lo que donaste. La deducción se calcula sola.",
    married: "Estoy casado/a: comparar con la declaración conjunta",
    spouseGross: "Salario bruto de tu cónyuge",
    spouseSocial: "Seguridad Social de tu cónyuge",
    spouseWithheld: "Retenciones de tu cónyuge",
    creditsLine: "Deducciones",
    jointTitle: "Individual o conjunta",
    jointLine: (individual, joint) => `Dos declaraciones individuales: ${individual}. Una conjunta: ${joint}.`,
    jointBetter: "Os sale mejor la declaración conjunta.",
    individualBetter: "Os salen mejor las dos declaraciones individuales.",
    sameBoth: "Las dos opciones dan lo mismo.",
    outcome: (minor, amount) => (minor < 0 ? `${amount} a devolver` : minor > 0 ? `${amount} a pagar` : "nada que pagar"),
    jointNote: "La cifra conjunta no incluye la deducción para sueldos bajos: la individual puede ser mejor de lo que parece aquí.",
  },
};
