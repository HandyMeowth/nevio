import type { RegionalCreditsValue } from "@/features/taxes/regional-credits";
import type { TaxRule } from "@/features/taxes/rules/types";
import { regionalCreditsAssumptions, regionalCreditsPending, regionalCreditsSubject } from "@/features/taxes/rules/es/regional-credits/shared";

const consultedOn = "2026-12-10";
const folderUrl =
  "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-extremadura";

/**
 * Extremadura: the nineteen credits of the 2025 manual, in its order.
 * Several of its income limits are 19,000 EUR in general and 28,000 EUR in municipalities under 3,000
 * inhabitants. NEVIO does not hold the municipality, so the higher limit is kept and nobody is ruled out wrongly.
 * The rent limit does not apply to large families in those municipalities: above it the credit is to be checked.
 */
export const regionalCreditsEx2026: TaxRule<RegionalCreditsValue> = {
  id: "es.irpf.regional-credits.ex.2026",
  jurisdiction: "ES",
  subject: regionalCreditsSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    community: "EX",
    manualYear: 2025,
    folderUrl,
    credits: [
      {
        id: "ex.employment",
        category: "other",
        title: { es: "Por trabajo dependiente", en: "Employment income" },
        who: {
          es: "Rendimientos íntegros del trabajo de hasta 12.000 € al año, con otros rendimientos netos, ganancias e imputaciones que no pasan de 300 €. No se suma a la de contribuyentes viudos.",
          en: "Gross employment income of up to 12,000 € a year, with other net income, gains and imputed income of no more than 300 €. It cannot be added to the credit for widowed taxpayers.",
        },
        amount: {"kind": "fixed", "amountMinor": 7500},
        page: "trabajo-dependiente",
      },
      {
        id: "ex.multiple-births",
        category: "family",
        title: { es: "Por partos múltiples", en: "Multiple births" },
        who: {
          es: "300 € por cada hijo nacido en un parto múltiple en el año que convive contigo el 31 de diciembre. Si convive con los dos progenitores y declaráis por separado, la mitad para cada uno. El límite de renta es de 19.000 € en general y de 28.000 € en municipios de menos de 3.000 habitantes.",
          en: "300 € for each child born in a multiple birth in the year who lives with you on 31 December. If the child lives with both parents and you file separately, half each. The income limit is 19,000 € in general and 28,000 € in municipalities under 3,000 inhabitants.",
        },
        amount: {"kind": "fixed", "amountMinor": 30000},
        baseLimitMinor: 2800000,
        page: "partos-multiples",
      },
      {
        id: "ex.foster-care",
        category: "family",
        title: { es: "Por acogimiento de menores", en: "Fostering children" },
        who: {
          es: "250 € por cada menor que convive contigo 183 días o más; 125 € si convive más de 90 días y menos de 183.",
          en: "250 € for each child who lives with you 183 days or more; 125 € for more than 90 and fewer than 183 days.",
        },
        amount: {"kind": "fixed", "amountMinor": 25000},
        page: "acogimiento-menores",
      },
      {
        id: "ex.disabled-relatives",
        category: "family",
        title: { es: "Por cuidado de familiares con discapacidad", en: "Caring for relatives with a disability" },
        who: {
          es: "Por cada ascendiente o descendiente con una discapacidad del 65 % o más, o con curatela, con rentas de hasta 16.800 €. 220 € si tiene reconocida una ayuda a la dependencia que aún no cobra el 31 de diciembre. El límite de renta es de 19.000 € en general y de 28.000 € en municipios de menos de 3.000 habitantes.",
          en: "For each parent, grandparent or child with a disability of 65% or more, or under guardianship, with income up to 16,800 €. 220 € if a dependency benefit is recognised but not yet paid on 31 December. The income limit is 19,000 € in general and 28,000 € in municipalities under 3,000 inhabitants.",
        },
        amount: {"kind": "fixed", "amountMinor": 15000},
        baseLimitMinor: 2800000,
        page: "cuidado-familiares-discapacidad",
      },
      {
        id: "ex.childcare",
        category: "family",
        title: { es: "Por cuidado de hijos menores de hasta 14 años inclusive", en: "Care of children up to and including age 14" },
        who: {
          es: "Los dos progenitores trabajáis y estáis de alta en la Seguridad Social. Cuentan una persona empleada de hogar, o guarderías, ludotecas y campamentos autorizados, con factura. Hasta 400 € al año por unidad de convivencia.",
          en: "Both parents work and are registered with Social Security. A household employee, or authorised nurseries, play centres and camps count, with an invoice. Up to 400 € a year per household.",
        },
        amount: {"kind": "percent", "percent": 10, "of": {"es": "lo pagado por el cuidado", "en": "the care costs"}, "maxMinor": 40000},
        baseLimitMinor: 2800000,
        page: "cuidado-hijos-menores-hasta-14-inclusive",
      },
      {
        id: "ex.widowed",
        category: "family",
        title: { es: "Para contribuyentes viudos", en: "Widowed taxpayers" },
        who: {
          es: "100 € en general y 200 € si tienes descendientes que cuentan para el mínimo por descendientes. El límite de renta es de 19.000 € en general y de 28.000 € en municipios de menos de 3.000 habitantes.",
          en: "100 € in general and 200 € if you have children who count for the allowance for descendants. The income limit is 19,000 € in general and 28,000 € in municipalities under 3,000 inhabitants.",
        },
        amount: {"kind": "fixed", "amountMinor": 10000},
        baseLimitMinor: 2800000,
        page: "contribuyentes-viudos",
      },
      {
        id: "ex.home-young",
        category: "housing",
        title: { es: "Por adquisición o rehabilitación de vivienda habitual para jóvenes y para víctimas del terrorismo", en: "Buying or rehabilitating a home, for the young and for victims of terrorism" },
        who: {
          es: "Tener menos de 36 años y comprar una vivienda nueva de protección pública como primera residencia en Extremadura. 5 %, sin exigir la protección pública, en municipios de menos de 3.000 habitantes. El límite de renta es de 19.000 € en general y de 28.000 € en municipios de menos de 3.000 habitantes.",
          en: "Being under 36 and buying a new, publicly protected home as your first residence in Extremadura. 5%, with no protection required, in municipalities under 3,000 inhabitants. The income limit is 19,000 € in general and 28,000 € in municipalities under 3,000 inhabitants.",
        },
        amount: {"kind": "percent", "percent": 3, "of": {"es": "lo pagado en el año", "en": "the amount paid in the year"}, "basisMaxMinor": 904000},
        baseLimitMinor: 2800000,
        page: "adquisicion-rehabilitacion-vivienda-habitual-jovenes",
      },
      {
        id: "ex.rent",
        category: "housing",
        title: { es: "Por arrendamiento de vivienda habitual", en: "Rent of your home" },
        who: {
          es: "Tener menos de 36 años, o ser familia numerosa, ascendiente separado con dos hijos, o tener una discapacidad del 65 % o más, con una base de hasta 28.000 €, sin otra vivienda a menos de 75 km y con el impuesto del contrato pagado o exento. Hasta 1.500 € en municipios de menos de 3.000 habitantes, donde el límite de renta no rige para familias numerosas.",
          en: "Being under 36, or a large family, a separated parent with two children, or having a disability of 65% or more, with a base of up to 28,000 €, no other home within 75 km and the tax on the contract paid or exempt. Up to 1,500 € in municipalities under 3,000 inhabitants, where the income limit does not apply to large families.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "lo pagado por el alquiler", "en": "the rent paid"}, "fact": "home-rent", "maxMinor": 100000},
        maxAge: 35,
        taperFromMinor: 2800000,
        page: "arrendamiento-vivienda-habitual",
      },
      {
        id: "ex.empty-homes",
        category: "housing",
        title: { es: "Para arrendadores de viviendas vacías", en: "Landlords of empty homes" },
        who: {
          es: "Vivienda vacía y sin uso durante un año que alquilas como vivienda habitual en Extremadura con un contrato de tres años o más, sin tener más de tres viviendas en propiedad o usufructo.",
          en: "A home empty and unused for a year that you let as a main home in Extremadura on a contract of three years or more, owning or holding in usufruct no more than three homes.",
        },
        amount: {"kind": "full", "of": {"es": "el rendimiento neto reducido del alquiler", "en": "the reduced net rental income"}, "maxMinor": 120000},
        page: "arrendadores-viviendas-vacias",
      },
      {
        id: "ex.rural-letting-works",
        category: "housing",
        title: { es: "Por inversiones en la rehabilitación de viviendas en zonas rurales para ser destinadas a su alquiler", en: "Rehabilitating homes in rural areas to let them" },
        who: {
          es: "Vivienda en un municipio o núcleo de menos de 3.000 habitantes, alquilada cinco años como vivienda habitual a quien no es pariente hasta el tercer grado, sin dedicarte a la promoción ni al arrendamiento. Sobre 9.040 € al año y 180.000 € en total.",
          en: "A home in a municipality or settlement under 3,000 inhabitants, let for five years as a main home to someone who is not a relative up to the third degree, when you are not in the development or letting business. On 9,040 € a year and 180,000 € in all.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo invertido en el año", "en": "the amount invested in the year"}, "basisMaxMinor": 904000},
        page: "inversiones-rehabilitacion-viviendas-zonas-rurales-alquiler",
      },
      {
        id: "ex.school-supplies",
        category: "education",
        title: { es: "Por la compra de material escolar", en: "School supplies" },
        who: {
          es: "15 € por cada hijo de 6 a 15 años. Los progenitores que conviven y declaran por separado se lo reparten a partes iguales. El límite de renta es de 19.000 € en general y de 28.000 € en municipios de menos de 3.000 habitantes.",
          en: "15 € for each child aged 6 to 15. Parents who live together and file separately split it equally. The income limit is 19,000 € in general and 28,000 € in municipalities under 3,000 inhabitants.",
        },
        amount: {"kind": "fixed", "amountMinor": 1500},
        baseLimitMinor: 2800000,
        page: "compra-material-escolar",
      },
      {
        id: "ex.new-companies",
        category: "investment",
        title: { es: "Por inversión en la adquisición de acciones y participaciones sociales como consecuencia de acuerdos de constitución de sociedades o ampliación de capital en las sociedades", en: "Investment in shares when companies are set up or increase their capital" },
        who: {
          es: "Sociedad con domicilio en Extremadura, actividad económica y un mínimo de empleo. Tu participación no pasa del 40 % y la mantienes tres años.",
          en: "A company based in Extremadura, with an economic activity and a minimum of employment. Your stake stays at 40% or under and you keep it three years.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "lo invertido en el año", "en": "the amount invested in the year"}, "maxMinor": 400000},
        page: "inversion-adquisicion-acciones-participaciones-sociales",
      },
      {
        id: "ex.rural-home",
        category: "housing",
        title: { es: "Por adquisición o rehabilitación de la vivienda habitual en zonas rurales", en: "Buying or rehabilitating your home in a rural area" },
        who: {
          es: "Vivienda habitual en un municipio o entidad local menor de menos de 3.000 habitantes, adquirida desde el 1 de enero de 2022. Sobre 9.040 € al año y 180.000 € en total, descontadas las subvenciones de la Junta.",
          en: "A main home in a municipality or minor local entity under 3,000 inhabitants, bought since 1 January 2022. On 9,040 € a year and 180,000 € in all, less the regional government's grants.",
        },
        amount: {"kind": "percent", "percent": 10, "of": {"es": "lo pagado en el año", "en": "the amount paid in the year"}, "basisMaxMinor": 904000},
        page: "adquisicion-rehabilitacion-vivienda-zonas-rurales",
      },
      {
        id: "ex.small-municipality",
        category: "other",
        title: { es: "Por residir habitualmente en municipios y entidades locales menores de Extremadura con población inferior a 3.000 habitantes", en: "Living in a municipality or minor local entity of Extremadura under 3,000 inhabitants" },
        who: {
          es: "Tener tu residencia habitual en un municipio o entidad local menor de Extremadura de menos de 3.000 habitantes.",
          en: "Having your main home in a municipality or minor local entity of Extremadura under 3,000 inhabitants.",
        },
        amount: {"kind": "formula", "text": {"es": "15 % de tu cuota íntegra autonómica", "en": "15% of the community's tax"}},
        baseLimitMinor: 2800000,
        page: "residir-habitualmente-municipios-menos-3000-habitantes",
      },
      {
        id: "ex.mortgage-interest-young",
        category: "housing",
        title: { es: "Por intereses de financiación ajena para la inversión en vivienda habitual para jóvenes", en: "Mortgage interest on a home, for the young" },
        who: {
          es: "Tener menos de 36 años y un préstamo hipotecario para tu primera vivienda habitual en Extremadura. Cuentan hasta 1.000 € de intereses al año.",
          en: "Being under 36 with a mortgage for your first main home in Extremadura. Up to 1,000 € of interest a year counts.",
        },
        amount: {"kind": "percent", "percent": 25, "of": {"es": "los intereses del préstamo", "en": "the loan interest"}, "basisMaxMinor": 100000},
        maxAge: 35,
        ageIsOnlyRoute: true,
        baseLimitMinor: 2800000,
        page: "intereses-financiacion-ajena",
      },
      {
        id: "ex.donations-culture-sport",
        category: "donations",
        title: { es: "Por donaciones de dinero a entidades culturales, artísticas y para patrocinio a deportistas", en: "Money gifts to cultural and artistic bodies and to sponsor sportspeople" },
        who: {
          es: "Donaciones a entidades culturales o artísticas con domicilio fiscal en Extremadura y a deportistas que practican su deporte de forma habitual. El máximo es común a las dos.",
          en: "Gifts to cultural or artistic bodies with their tax address in Extremadura and to sportspeople who practise their sport regularly. The ceiling covers both together.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "lo donado", "en": "the gifts"}, "maxMinor": 50000},
        page: "donaciones-dinero-entidades-culturales-artisticas-deportistas",
      },
      {
        id: "ex.newcomers",
        category: "other",
        title: { es: "Para contribuyentes que trasladen su residencia habitual a Extremadura", en: "Taxpayers who move their home to Extremadura" },
        who: {
          es: "Trasladar tu residencia habitual a Extremadura desde el 1 de enero de 2025 y mantenerla tres años seguidos. El año del traslado y los dos siguientes. 75 % si tienes menos de 36 años.",
          en: "Moving your main home to Extremadura since 1 January 2025 and keeping it three years running. The year of the move and the two after it. 75% if you are under 36.",
        },
        amount: {"kind": "formula", "text": {"es": "50 % de tu cuota íntegra autonómica", "en": "50% of the community's tax"}},
        page: "contribuyentes-que-trasladen-residencia-habitual-extremadura",
      },
      {
        id: "ex.als-aid",
        category: "other",
        title: { es: "Por la obtención de ayudas o subvenciones otorgadas por la Comunidad Autónoma de Extremadura a las personas con enfermedad de Esclerosis Lateral Amiotrófica", en: "Aid from the regional government for people with amyotrophic lateral sclerosis (ALS)" },
        who: {
          es: "Haber incluido en tu base general una ayuda de la Junta de Extremadura para pacientes de ELA.",
          en: "Having included in your general base aid from the regional government for ALS patients.",
        },
        amount: {"kind": "formula", "text": {"es": "El tipo medio de gravamen aplicado al importe de la ayuda", "en": "The average tax rate applied to the amount of the aid"}},
        page: "obtencion-ayudas-subvenciones-personas-enfermedad-amiotrofica",
      },
      {
        id: "ex.als",
        category: "family",
        title: { es: "Destinada a los enfermos de Esclerosis Lateral Amiotrófica y sus familiares", en: "People with amyotrophic lateral sclerosis (ALS) and their relatives" },
        who: {
          es: "Tener ELA, o ser el cónyuge o pareja que convive con la persona enferma o la tiene a cargo, o un descendiente o ascendiente con derecho al mínimo. Entre varios se reparte a partes iguales.",
          en: "Having ALS, or being the spouse or partner who lives with or looks after the person, or a child or parent with the right to the allowance. Several people split it equally.",
        },
        amount: {"kind": "fixed", "amountMinor": 200000},
        page: "destinada-enfermos-esclerosis-lateral-amiotrofica-familiares",
      },
    ],
  },
  sources: [
    {
      title: "Manual práctico de Renta 2025. Parte 2. Deducciones autonómicas: Comunidad Autónoma de Extremadura",
      publisher: "Agencia Tributaria",
      url: `${folderUrl}.html`,
      consultedOn,
    },
  ],
  assumptions: regionalCreditsAssumptions,
  status: "reviewed",
  pendingLegalBasis: regionalCreditsPending,
};
