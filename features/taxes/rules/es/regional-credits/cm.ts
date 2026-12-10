import type { RegionalCreditsValue } from "@/features/taxes/regional-credits";
import type { TaxRule } from "@/features/taxes/rules/types";
import { regionalCreditsAssumptions, regionalCreditsPending, regionalCreditsSubject } from "@/features/taxes/rules/es/regional-credits/shared";

const consultedOn = "2026-12-10";
const folderUrl =
  "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-castilla-mancha";

/**
 * Castilla-La Mancha: the twenty-seven credits of the 2025 manual, in its order.
 * The rent credits read the base less the allowance for descendants, which NEVIO does not hold on its own.
 * So they are ruled out only when the base less the whole allowance passes the limit, and left to check when
 * the plain base passes it.
 */
export const regionalCreditsCm2026: TaxRule<RegionalCreditsValue> = {
  id: "es.irpf.regional-credits.cm.2026",
  jurisdiction: "ES",
  subject: regionalCreditsSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    community: "CM",
    manualYear: 2025,
    folderUrl,
    credits: [
      {
        id: "cm.birth",
        category: "family",
        title: { es: "Por nacimiento o adopción de hijos", en: "Birth or adoption of children" },
        who: {
          es: "Por cada hijo nacido o adoptado en el año: 100 € si es uno, 500 € por cada uno si son dos y 900 € por cada uno si son tres o más.",
          en: "For each child born or adopted in the year: 100 € for one, 500 € each for two and 900 € each for three or more.",
        },
        amount: {"kind": "fixed", "amountMinor": 10000, "per": "newborn"},
        shared: true,
        baseLimitMinor: 2700000,
        page: "nacimiento-adopcion-hijos",
      },
      {
        id: "cm.large-family",
        category: "family",
        title: { es: "Por familia numerosa", en: "Large families" },
        who: {
          es: "Tener el título de familia numerosa. 400 € en categoría especial; 300 € y 900 € si un miembro tiene una discapacidad del 65 % o más.",
          en: "Holding the large-family title. 400 € in the special category; 300 € and 900 € if a member has a disability of 65% or more.",
        },
        amount: {"kind": "fixed", "amountMinor": 20000},
        baseLimitMinor: 2700000,
        page: "familia-numerosa",
      },
      {
        id: "cm.single-parent",
        category: "family",
        title: { es: "Por familia monoparental", en: "Single-parent families" },
        who: {
          es: "Progenitor separado legalmente o sin matrimonio, con hijos menores o con medidas de apoyo que conviven contigo y dependen solo de ti.",
          en: "A parent who is legally separated or unmarried, with children under 18 or under support measures who live with you and depend on you alone.",
        },
        amount: {"kind": "fixed", "amountMinor": 20000},
        baseLimitMinor: 2700000,
        page: "familia-monoparental",
      },
      {
        id: "cm.school-costs",
        category: "education",
        title: { es: "Por gastos en la adquisición de libros de texto, por la enseñanza de idiomas y otros gastos relacionados con la educación", en: "Textbooks, language lessons and other education costs" },
        who: {
          es: "El 100 % de los libros de texto y el 15 % de idiomas extraescolares, refuerzo, acceso a internet y estudios fuera del municipio. El máximo por hijo depende de tu base menos el mínimo por descendientes: en individual, 100 € hasta 6.500 €, 75 € hasta 10.000 € y 50 € hasta 12.500 €; 150 € en familia numerosa hasta 30.000 €. Las becas se restan.",
          en: "100% of textbooks and 15% of after-school languages, tutoring, internet access and studies outside your town. The most per child depends on your base less the allowance for descendants: on a single return, 100 € up to 6,500 €, 75 € up to 10,000 € and 50 € up to 12,500 €; 150 € for a large family up to 30,000 €. Grants are taken off.",
        },
        amount: {"kind": "full", "of": {"es": "los libros de texto", "en": "the textbooks"}, "maxMinor": 15000},
        page: "gastos-adquisicion-libros-texto-ensenanza-idiomas",
      },
      {
        id: "cm.nursery",
        category: "family",
        title: { es: "Por gastos de guardería", en: "Nursery costs" },
        who: {
          es: "Hijos de menos de 3 años en guardería o centro de educación infantil. Hasta 500 € por hijo, y 250 € el año en que cumple 3.",
          en: "Children under 3 at a nursery or early-years centre. Up to 500 € per child, and 250 € in the year they turn 3.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "los gastos de guardería", "en": "the nursery costs"}, "maxMinor": 50000},
        baseLimitMinor: 2700000,
        page: "gastos-guarderia",
      },
      {
        id: "cm.disability",
        category: "other",
        title: { es: "Por discapacidad del contribuyente", en: "Taxpayers with a disability" },
        who: {
          es: "Tener una discapacidad del 65 % o más y derecho al mínimo por discapacidad.",
          en: "Having a disability of 65% or more and the right to the disability allowance.",
        },
        amount: {"kind": "fixed", "amountMinor": 30000},
        baseLimitMinor: 2700000,
        page: "discapacidad-contribuyente",
      },
      {
        id: "cm.family-disability",
        category: "family",
        title: { es: "Por discapacidad de ascendientes o descendientes", en: "Parents or children with a disability" },
        who: {
          es: "Por cada ascendiente o descendiente con una discapacidad del 65 % o más.",
          en: "For each parent, grandparent or child with a disability of 65% or more.",
        },
        amount: {"kind": "fixed", "amountMinor": 30000},
        baseLimitMinor: 2700000,
        page: "discapacidad-ascendientes-descendientes",
      },
      {
        id: "cm.over-75",
        category: "other",
        title: { es: "Para contribuyentes mayores de 75 años", en: "Taxpayers over 75" },
        who: {
          es: "Tener más de 75 años y no vivir más de 30 días al año en un centro residencial de la Junta. No se suma a la deducción por discapacidad de la misma persona.",
          en: "Being over 75 and not living more than 30 days a year in one of the Junta's residential centres. It cannot be added to the disability credit for the same person.",
        },
        amount: {"kind": "fixed", "amountMinor": 15000},
        baseLimitMinor: 2700000,
        page: "contribuyentes-mayores-75-anos",
      },
      {
        id: "cm.ascendants-over-75",
        category: "family",
        title: { es: "Por el cuidado de ascendientes mayores de 75 años", en: "Care of parents or grandparents over 75" },
        who: {
          es: "Por cada ascendiente mayor de 75 años que da derecho al mínimo por ascendientes y no vive más de 30 días al año en un centro residencial de la Junta.",
          en: "For each parent or grandparent over 75 who gives the right to the allowance for ascendants and does not live more than 30 days a year in one of the Junta's residential centres.",
        },
        amount: {"kind": "fixed", "amountMinor": 15000},
        baseLimitMinor: 2700000,
        page: "cuidado-ascendientes-mayores-75-anos",
      },
      {
        id: "cm.foster-children",
        category: "family",
        title: { es: "Por acogimiento familiar no remunerado de menores", en: "Unpaid foster care of children" },
        who: {
          es: "Menores en acogimiento oficial que conviven contigo más de 183 días, sin ayudas de la Junta por ello. 600 € por el segundo o siguientes.",
          en: "Children in official foster care who live with you more than 183 days, with no aid from the Junta for it. 600 € for the second or later.",
        },
        amount: {"kind": "fixed", "amountMinor": 50000},
        baseLimitMinor: 1250000,
        page: "acogimiento-familiar-no-remunerado-menores",
      },
      {
        id: "cm.foster-elderly",
        category: "family",
        title: { es: "Por acogimiento no remunerado de mayores de 65 años o con discapacidad", en: "Unpaid care at home of people over 65 or with a disability" },
        who: {
          es: "Por cada persona mayor de 65 años o con una discapacidad del 33 % o más que convive contigo más de 183 días al año sin contraprestación ni ayudas. Un mayor de 65 no puede ser pariente hasta el cuarto grado.",
          en: "For each person over 65 or with a disability of 33% or more who lives with you more than 183 days a year, unpaid and without aid. A person over 65 cannot be a relative up to the fourth degree.",
        },
        amount: {"kind": "fixed", "amountMinor": 60000},
        baseLimitMinor: 1250000,
        page: "acogimiento-no-remunerado-mayores-65-discapacidad",
      },
      {
        id: "cm.rent-young",
        category: "housing",
        title: { es: "Por arrendamiento de vivienda habitual por menores de 36 años", en: "Rent of your home under 36" },
        who: {
          es: "Tener menos de 36 años. 20 % y hasta 612 € en municipios de hasta 2.500 habitantes y en algunos de hasta 10.000 alejados de las ciudades. La base, menos el mínimo por descendientes, no puede pasar de 12.500 € en individual. Se indica el NIF del arrendador.",
          en: "Being under 36. 20% and up to 612 € in municipalities of up to 2,500 people and in some of up to 10,000 far from the cities. The base, less the allowance for descendants, cannot exceed 12,500 € on a single return. The landlord's tax number goes on the return.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo pagado por el alquiler", "en": "the rent paid"}, "fact": "home-rent", "maxMinor": 50000},
        maxAge: 35,
        ageIsOnlyRoute: true,
        netBaseLimitMinor: 1250000,
        taperFromMinor: 1250000,
        page: "arrendamiento-vivienda-habitual-menores-36-anos",
      },
      {
        id: "cm.rent-after-foreclosure",
        category: "housing",
        title: { es: "Por arrendamiento de vivienda habitual vinculado a determinadas operaciones de dación en pago", en: "Rent of your home after handing it over to settle the mortgage" },
        who: {
          es: "Alquilar tu vivienda habitual tras una dación en pago de la deuda hipotecaria. La base, menos el mínimo por descendientes, no puede pasar de 12.500 € en individual. Se indica el NIF del arrendador.",
          en: "Renting your home after handing it over in settlement of the mortgage debt. The base, less the allowance for descendants, cannot exceed 12,500 € on a single return. The landlord's tax number goes on the return.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo pagado por el alquiler", "en": "the rent paid"}, "maxMinor": 50000},
        netBaseLimitMinor: 1250000,
        taperFromMinor: 1250000,
        page: "arrendamiento-vivienda-habitual-vinculado-dacion-pago",
      },
      {
        id: "cm.rent-large-family",
        category: "housing",
        title: { es: "Por arrendamiento de vivienda habitual por familias numerosas", en: "Rent of your home for large families" },
        who: {
          es: "Tener el título de familia numerosa. La base, menos el mínimo por descendientes, no puede pasar de 12.500 € en individual. Se indica el NIF del arrendador.",
          en: "Holding the large-family title. The base, less the allowance for descendants, cannot exceed 12,500 € on a single return. The landlord's tax number goes on the return.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo pagado por el alquiler", "en": "the rent paid"}, "maxMinor": 50000},
        netBaseLimitMinor: 1250000,
        taperFromMinor: 1250000,
        page: "arrendamiento-vivienda-habitual-familias-numerosas",
      },
      {
        id: "cm.rent-single-parent",
        category: "housing",
        title: { es: "Por arrendamiento de vivienda habitual por familias monoparentales", en: "Rent of your home for single-parent families" },
        who: {
          es: "Ser una familia monoparental. La base, menos el mínimo por descendientes, no puede pasar de 12.500 € en individual. Se indica el NIF del arrendador.",
          en: "Being a single-parent family. The base, less the allowance for descendants, cannot exceed 12,500 € on a single return. The landlord's tax number goes on the return.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo pagado por el alquiler", "en": "the rent paid"}, "maxMinor": 50000},
        netBaseLimitMinor: 1250000,
        taperFromMinor: 1250000,
        page: "arrendamiento-vivienda-habitual-familias-monoparentales",
      },
      {
        id: "cm.rent-disability",
        category: "housing",
        title: { es: "Por arrendamiento de vivienda habitual por personas con discapacidad", en: "Rent of your home with a disability" },
        who: {
          es: "Tener una discapacidad del 65 % o más. La base, menos el mínimo por descendientes, no puede pasar de 12.500 € en individual. Se indica el NIF del arrendador.",
          en: "Having a disability of 65% or more. The base, less the allowance for descendants, cannot exceed 12,500 € on a single return. The landlord's tax number goes on the return.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo pagado por el alquiler", "en": "the rent paid"}, "maxMinor": 50000},
        netBaseLimitMinor: 1250000,
        taperFromMinor: 1250000,
        page: "arrendamiento-vivienda-habitual-personas-discapacidad",
      },
      {
        id: "cm.donations-development",
        category: "donations",
        title: { es: "Por cantidades donadas para la cooperación internacional al desarrollo y a las entidades para la lucha contra la pobreza, la exclusión social y la ayuda a personas con discapacidad", en: "Gifts for development cooperation and to bodies fighting poverty and exclusion or helping people with a disability" },
        who: {
          es: "Donaciones de dinero a ONG, fundaciones y asociaciones sin ánimo de lucro inscritas en Castilla-La Mancha. Lo donado que cuenta no pasa del 10 % de tu base liquidable.",
          en: "Money gifts to NGOs, foundations and non-profit associations registered in Castilla-La Mancha. The gifts that count stop at 10% of your taxable base.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo donado", "en": "the gifts"}},
        page: "cantidades-donadas-cooperacion-internacional-desarrollo",
      },
      {
        id: "cm.donations-research",
        category: "donations",
        title: { es: "Por donaciones con finalidad en investigación y desarrollo científico e innovación empresarial", en: "Gifts for scientific research and business innovation" },
        who: {
          es: "Donaciones de dinero a la Junta, a sus organismos públicos o a entidades sin ánimo de lucro inscritas en sus registros.",
          en: "Money gifts to the Junta, its public bodies or non-profit bodies on its registers.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo donado", "en": "the gifts"}, "quotaLimitPercent": 10},
        page: "donaciones-finalidad-investigacion-desarrollo-cientifico",
      },
      {
        id: "cm.donations-culture",
        category: "donations",
        title: { es: "Por donaciones de bienes culturales y contribuciones a favor de la conservación, reparación y restauración de bienes pertenecientes al patrimonio cultural de Castilla-La Mancha, y para fines culturales, incluidos en el plan de mecenazgo cultural de Castilla-La Mancha", en: "Gifts of cultural items and contributions to conserve the cultural heritage of Castilla-La Mancha" },
        who: {
          es: "Donar bienes culturales inventariados, pagar su conservación o donar para fines culturales del plan de mecenazgo. Lo que cuenta no pasa del 10 % de tu base liquidable. No se suma al crédito fiscal del 25 %.",
          en: "Giving inventoried cultural items, paying for their conservation or giving for cultural purposes under the patronage plan. What counts stops at 10% of your taxable base. It cannot be added to the 25% tax credit.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo donado o invertido", "en": "the gifts or spending"}},
        page: "donaciones-conservacion-restauracion-patrimonio-cultural",
      },
      {
        id: "cm.mortgage-interest-young",
        category: "housing",
        title: { es: "Por los gastos en intereses por la financiación ajena de la adquisición de primera vivienda habitual por menores de 40 años", en: "Mortgage interest on a first home under 40" },
        who: {
          es: "Tener menos de 40 años y un préstamo a interés variable por tu primera vivienda habitual. 100 € en el tramo intermedio de renta.",
          en: "Being under 40 with a variable-rate loan for your first home. 100 € in the middle income band.",
        },
        amount: {"kind": "full", "of": {"es": "los intereses pagados en el año", "en": "the interest paid in the year"}, "maxMinor": 15000},
        maxAge: 39,
        ageIsOnlyRoute: true,
        baseLimitMinor: 2700000,
        page: "gastos-intereses-financiacion-ajena",
      },
      {
        id: "cm.rural-residence",
        category: "other",
        title: { es: "Por residencia habitual en zonas rurales", en: "Living in a rural area" },
        who: {
          es: "Residir de verdad en un municipio de una zona despoblada, acreditado con el padrón y la tarjeta sanitaria o la matrícula escolar. Hasta el 25 % en zonas de extrema despoblación con menos de 2.000 habitantes.",
          en: "Really living in a municipality of a depopulated area, shown by the municipal register and the health card or school enrolment. Up to 25% in areas of extreme depopulation with fewer than 2,000 people.",
        },
        amount: {"kind": "formula", "text": {"es": "Entre el 10 % y el 25 % de tu cuota íntegra autonómica, según la zona y el tamaño del municipio", "en": "Between 10% and 25% of the community's tax, depending on the area and the size of the municipality"}},
        page: "residencia-habitual-zonas-rurales",
      },
      {
        id: "cm.rural-home",
        category: "housing",
        title: { es: "Por adquisición o rehabilitación de la vivienda habitual en zonas rurales", en: "Buying or renovating your home in a rural area" },
        who: {
          es: "Compra o rehabilitación desde el 1 de enero de 2021 de tu vivienda habitual en un municipio escasamente poblado de menos de 5.000 habitantes.",
          en: "Buying or renovating from 1 January 2021 your home in a sparsely populated municipality of fewer than 5,000 people.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo pagado en el año", "en": "what you paid in the year"}, "basisMaxMinor": 1200000},
        page: "adquisicion-rehabilitacion-vivienda-habitual-zonas-rurales",
      },
      {
        id: "cm.move",
        category: "other",
        title: { es: "Por traslado de vivienda habitual", en: "Moving home for work" },
        who: {
          es: "Trasladarte por trabajo a un municipio escasamente poblado de Castilla-La Mancha y quedarte cuatro años. El año del cambio y el siguiente, con una base liquidable inferior a 22.946 € en individual.",
          en: "Moving for work to a sparsely populated municipality of Castilla-La Mancha and staying four years. The year of the move and the next, with a taxable base under 22,946 € on a single return.",
        },
        amount: {"kind": "fixed", "amountMinor": 50000},
        baseLimitMinor: 2294599,
        page: "traslado-vivienda-habitual",
      },
      {
        id: "cm.new-companies",
        category: "investment",
        title: { es: "Por inversión en la adquisición de acciones y participaciones sociales como consecuencia de acuerdos de constitución de sociedades o ampliación de capital en las sociedades mercantiles", en: "Investment in shares when a company is set up or increases its capital" },
        who: {
          es: "Sociedad con domicilio fiscal en Castilla-La Mancha, en escritura pública. Tu participación no pasa del 40 % y se mantiene tres años, sin funciones ejecutivas.",
          en: "A company with its tax domicile in Castilla-La Mancha, by public deed. Your stake stays at 40% or under and is kept three years, with no executive role.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "lo invertido en el año", "en": "the amount invested in the year"}, "maxMinor": 400000},
        page: "inversion-adquisicion-acciones-participaciones",
      },
      {
        id: "cm.social-economy",
        category: "investment",
        title: { es: "Por inversión en entidades de la economía social", en: "Investment in social-economy bodies" },
        who: {
          es: "Entidad con domicilio social y fiscal en la región y al menos una persona contratada a jornada completa. Tu participación no pasa del 40 % y se mantiene cinco años.",
          en: "A body with its registered office and tax domicile in the region and at least one full-time employee. Your stake stays at 40% or under and is kept five years.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "lo invertido en el año", "en": "the amount invested in the year"}, "maxMinor": 400000},
        page: "inversion-entidades-economia-social",
      },
      {
        id: "cm.home-savings",
        category: "housing",
        title: { es: "Por ahorro-inversión en la adquisición o construcción de la primera vivienda habitual", en: "Saving to buy or build your first home" },
        who: {
          es: "Tener menos de 36 años y ahorrar en una cuenta para tu primera vivienda habitual, que compras antes de seis años. Hasta 3.000 € en total.",
          en: "Being under 36 and saving in an account for your first home, which you buy within six years. Up to 3,000 € in all.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo depositado en el año", "en": "the amount deposited in the year"}, "maxMinor": 75000},
        maxAge: 35,
        ageIsOnlyRoute: true,
        baseLimitMinor: 2700000,
        page: "ahorro-inversion-adquisicion-vivienda-habitual",
      },
      {
        id: "cm.assistance-dog",
        category: "other",
        title: { es: "Por gastos derivados de controles veterinarios y vacunación por la tenencia de perros de asistencia", en: "Vet checks and vaccination of an assistance dog" },
        who: {
          es: "Tener un perro de asistencia reconocido, con factura y sin subvención por esos gastos.",
          en: "Keeping a recognised assistance dog, with an invoice and no subsidy for those costs.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "esos gastos veterinarios", "en": "those vet costs"}, "maxMinor": 10000},
        baseLimitMinor: 2700000,
        page: "gastos-derivados-controles-veterinarios-vacunacion",
      },
    ],
  },
  sources: [
    {
      title: "Manual práctico de Renta 2025. Parte 2. Deducciones autonómicas: Comunidad Autónoma de Castilla-La Mancha",
      publisher: "Agencia Tributaria",
      url: `${folderUrl}.html`,
      consultedOn,
    },
  ],
  assumptions: regionalCreditsAssumptions,
  status: "reviewed",
  pendingLegalBasis: regionalCreditsPending,
};
