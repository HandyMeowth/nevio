import type { RegionalCreditsValue } from "@/features/taxes/regional-credits";
import type { TaxRule } from "@/features/taxes/rules/types";
import { regionalCreditsAssumptions, regionalCreditsPending, regionalCreditsSubject } from "@/features/taxes/rules/es/regional-credits/shared";

const consultedOn = "2026-12-10";
const folderUrl =
  "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-cataluna";

/** The home rent credit, read by the savings screen too, so the two cannot drift apart. */
export const ctRent = { percent: 10, maxMinor: 50_000, maxAge: 35, netBaseLimitMinor: 3_000_000 } as const;
export const ctBirthPerChildMinor = 15_000;

/** Cataluña: the thirteen credits of the 2025 manual, in its order. */
export const regionalCreditsCt2026: TaxRule<RegionalCreditsValue> = {
  id: "es.irpf.regional-credits.ct.2026",
  jurisdiction: "ES",
  subject: regionalCreditsSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    community: "CT",
    manualYear: 2025,
    folderUrl,
    credits: [
      {
        id: "ct.birth",
        category: "family",
        title: {
          es: "Por nacimiento o adopción de un hijo o de una hija o por acogimiento familiar",
          en: "Birth, adoption or foster care of a child",
        },
        who: {
          es: "Un menor nacido, adoptado o acogido en el año. 150 € en la declaración individual de cada progenitor; 300 € en la conjunta de ambos o en una familia monoparental.",
          en: "A child born, adopted or fostered in the year. 150 € on each parent's own return; 300 € on the parents' joint return or for a single-parent family.",
        },
        amount: { kind: "fixed", amountMinor: ctBirthPerChildMinor, per: "newborn" },
        page: "nacimiento-adopcion-hijo-hija-acogimiento-familiar",
      },
      {
        id: "ct.widowed",
        category: "family",
        title: {
          es: "Para contribuyentes que hayan quedado viudos en los ejercicios 2023, 2024 y 2025",
          en: "Taxpayers widowed in 2023, 2024 or 2025",
        },
        who: {
          es: "El año en que enviudas y los dos siguientes. 300 € si tienes a tu cargo descendientes que dan derecho al mínimo por descendientes.",
          en: "The year you are widowed and the two after it. 300 € if you have dependent children who give the right to the allowance for descendants.",
        },
        amount: { kind: "fixed", amountMinor: 15_000 },
        page: "contribuyentes-que-hayan-quedado-viudos",
      },
      {
        id: "ct.rent",
        category: "housing",
        title: { es: "Por alquiler de la vivienda habitual", en: "Rent of your home" },
        who: {
          es: "Tener 35 años o menos, o haber estado en paro 183 días o más en el año, o una discapacidad del 65 % o más, o ser viudo o viuda con 65 años o más. Las familias numerosas o monoparentales llegan a 1.000 €. Hay que indicar el NIF del arrendador.",
          en: "Being 35 or under, or unemployed for 183 days or more in the year, or with a disability of 65% or more, or widowed and 65 or over. Large and single-parent families reach 1,000 €. The landlord's tax number goes on the return.",
        },
        amount: {
          kind: "percent",
          percent: ctRent.percent,
          of: { es: "lo pagado por el alquiler", en: "the rent paid" },
          fact: "home-rent",
          maxMinor: ctRent.maxMinor,
        },
        maxAge: ctRent.maxAge,
        netBaseLimitMinor: ctRent.netBaseLimitMinor,
        page: "alquiler-vivienda-habitual",
      },
      {
        id: "ct.home-renovation",
        category: "housing",
        title: { es: "Por rehabilitación de la vivienda habitual", en: "Renovation of your home" },
        who: {
          es: "Lo pagado en el año por la rehabilitación de la vivienda que es o va a ser tu vivienda habitual, en el sentido que la ley da a rehabilitación.",
          en: "What you paid in the year to renovate the home you live in or will live in, in the sense the law gives to renovation.",
        },
        amount: { kind: "percent", percent: 1.5, of: { es: "lo pagado por la rehabilitación", en: "what the renovation cost" }, basisMaxMinor: 904_000 },
        page: "rehabilitacion-vivienda-habitual",
      },
      {
        id: "ct.study-loan-interest",
        category: "education",
        title: {
          es: "Por el pago de intereses de préstamos para los estudios de máster y doctorado",
          en: "Interest on loans for master's and doctoral studies",
        },
        who: {
          es: "Préstamos concedidos a través de la Agència de Gestió d'Ajuts Universitaris i de Recerca. Se indica el número del préstamo en la declaración.",
          en: "Loans granted through the Agència de Gestió d'Ajuts Universitaris i de Recerca. The loan number goes on the return.",
        },
        amount: { kind: "full", of: { es: "los intereses pagados en el año", en: "the interest paid in the year" } },
        page: "pago-intereses-prestamos",
      },
      {
        id: "ct.donations-language",
        category: "donations",
        title: {
          es: "Por donativos a entidades que fomentan el uso de la lengua catalana o de la occitana",
          en: "Gifts to bodies that promote Catalan or Occitan",
        },
        who: {
          es: "Donativos al Institut d'Estudis Catalans, al Institut d'Estudis Aranesos o a entidades del censo de política lingüística.",
          en: "Gifts to the Institut d'Estudis Catalans, the Institut d'Estudis Aranesos or bodies on the language-policy register.",
        },
        amount: { kind: "percent", percent: 15, of: { es: "lo donado", en: "the gifts" }, quotaLimitPercent: 10 },
        page: "donativos-entidades-que-fomentan-lengua-occitana",
      },
      {
        id: "ct.donations-research",
        category: "donations",
        title: {
          es: "Por donativos a entidades que fomentan la investigación científica y el desarrollo y la innovación tecnológicos",
          en: "Gifts to bodies that promote scientific research and technological development",
        },
        who: {
          es: "Donativos a universidades catalanas, a sus institutos y centros de investigación, o a centros de investigación promovidos o participados por la Generalitat.",
          en: "Gifts to Catalan universities, their institutes and research centres, or research centres promoted or part-owned by the Generalitat.",
        },
        amount: { kind: "percent", percent: 30, of: { es: "lo donado", en: "the gifts" }, quotaLimitPercent: 10 },
        page: "donativos-entidades-que-fomentan-investigacion",
      },
      {
        id: "ct.donations-environment",
        category: "donations",
        title: {
          es: "Por donaciones a determinadas entidades en beneficio del medio ambiente, la conservación del patrimonio natural y de custodia del territorio",
          en: "Gifts to certain bodies for the environment, natural heritage and land stewardship",
        },
        who: {
          es: "Donaciones a fundaciones o asociaciones del censo de entidades ambientales de la Generalitat.",
          en: "Gifts to foundations or associations on the Generalitat's register of environmental bodies.",
        },
        amount: { kind: "percent", percent: 15, of: { es: "lo donado", en: "the gifts" }, quotaLimitPercent: 5 },
        page: "donaciones-determinadas-entidades-beneficio",
      },
      {
        id: "ct.angel-investor",
        category: "investment",
        title: {
          es: "Por inversión por un ángel inversor para la adquisición de acciones o participaciones sociales",
          en: "Angel investment in shares of new companies",
        },
        who: {
          es: "Sociedad con domicilio en Cataluña, creada en los tres años anteriores, que factura hasta 1.000.000 € y tiene al menos una persona contratada. Tu participación con la de tu familia no pasa del 35 % y se mantiene tres años. 50 % si la sociedad nace de una universidad o un centro de investigación.",
          en: "A company based in Cataluña, set up in the previous three years, with turnover up to 1,000,000 € and at least one employee. Your stake with your family's stays at 35% or under and is kept three years. 50% if the company comes from a university or research centre.",
        },
        amount: { kind: "percent", percent: 40, of: { es: "lo invertido en el año", en: "the amount invested in the year" }, maxMinor: 1_200_000 },
        page: "inversion-angel-inversor",
      },
      {
        id: "ct.several-payers",
        category: "other",
        title: {
          es: "Por obligación de presentar la declaración del IRPF por razón de tener más de un pagador",
          en: "Having to file because of more than one payer",
        },
        who: {
          es: "Salarios de entre 15.876 € y 22.000 € de más de un pagador. No se aplica si tienes rendimientos de actividades económicas no sometidos a retención, sea cual sea su importe.",
          en: "Pay between 15,876 € and 22,000 € from more than one payer. It does not apply if you have self-employment income not subject to withholding, whatever its amount.",
        },
        amount: {
          kind: "formula",
          text: {
            es: "La diferencia entre tu cuota íntegra autonómica y la estatal, cuando es positiva",
            en: "The difference between the community's tax and the state's, when it is positive",
          },
        },
        page: "presentar-declaracion-irpf-razon-tener-pagador",
      },
      {
        id: "ct.rent-gender-violence",
        category: "housing",
        title: {
          es: "Por alquiler de la vivienda habitual de víctimas de violencia machista",
          en: "Rent of the home of victims of gender-based violence",
        },
        who: {
          es: "Ser titular del contrato y acreditar la condición según la Ley 5/2008. 25 % y hasta 1.200 € con una discapacidad del 65 % o más o un hijo menor a cargo. Tres ejercicios seguidos como máximo.",
          en: "Being the tenant on the contract and proving the status under Ley 5/2008. 25% and up to 1,200 € with a disability of 65% or more or a dependent child under 18. Three years in a row at most.",
        },
        amount: { kind: "percent", percent: 20, of: { es: "lo pagado por el alquiler", en: "the rent paid" }, maxMinor: 100_000 },
        netBaseLimitMinor: 3_000_000,
        page: "alquiler-vivienda-habitual-victimas-violencia-machista",
      },
      {
        id: "ct.cooperatives",
        category: "investment",
        title: {
          es: "Por inversión en sociedades cooperativas agrarias y de vivienda",
          en: "Investment in farming and housing cooperatives",
        },
        who: {
          es: "Aportaciones al capital de cooperativas agrarias o de vivienda inscritas en Cataluña, siendo socio con el 25 % de los votos como máximo. Se mantienen cinco años y la cooperativa lo certifica.",
          en: "Capital paid into farming or housing cooperatives registered in Cataluña, as a member with 25% of the votes at most. Kept five years, with the cooperative's certificate.",
        },
        amount: { kind: "percent", percent: 20, of: { es: "lo aportado al capital", en: "the capital paid in" }, maxMinor: 300_000 },
        page: "inversion-sociedades-cooperativas",
      },
      {
        id: "ct.home-purchase",
        category: "housing",
        title: {
          es: "Tramo autonómico de la deducción por inversión en vivienda habitual",
          en: "The community's share of the credit for buying your home",
        },
        who: {
          es: "Solo si ya aplicas el régimen transitorio de la deducción estatal por compra de vivienda. 9 % si la compraste antes del 30 de julio de 2011 y cumples otra condición de edad, paro, discapacidad o hijos, con un límite de renta de 30.000 €. 15 % en obras de adecuación por discapacidad.",
          en: "Only if you already apply the transitional regime of the state credit for buying a home. 9% if you bought it before 30 July 2011 and meet a further condition of age, unemployment, disability or children, with an income limit of 30,000 €. 15% for adaptation works for a disability.",
        },
        amount: { kind: "formula", text: { es: "7,5 % de lo pagado en el año, en general", en: "7.5% of what you paid in the year, as a rule" } },
        page: "tramo-autonomico-deduccion-inversion-vivienda-habitual",
      },
    ],
  },
  sources: [
    {
      title: "Manual práctico de Renta 2025. Parte 2. Deducciones autonómicas: Comunidad Autónoma de Cataluña",
      publisher: "Agencia Tributaria",
      url: `${folderUrl}.html`,
      consultedOn,
    },
  ],
  assumptions: regionalCreditsAssumptions,
  status: "reviewed",
  pendingLegalBasis: regionalCreditsPending,
};
