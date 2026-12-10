import type { RegionalCreditsValue } from "@/features/taxes/regional-credits";
import type { TaxRule } from "@/features/taxes/rules/types";
import { regionalCreditsAssumptions, regionalCreditsPending, regionalCreditsSubject } from "@/features/taxes/rules/es/regional-credits/shared";

const consultedOn = "2026-12-10";
const folderUrl =
  "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-castilla-leon";

/**
 * Castilla y León: the seventeen credits of the 2025 manual, in its order. Its income limit, where there is one,
 * is 18,900 EUR of base less the personal and family allowance on a single return. The page's last entry is a
 * note on the order in which the credits are applied, not a credit.
 */
export const regionalCreditsCl2026: TaxRule<RegionalCreditsValue> = {
  id: "es.irpf.regional-credits.cl.2026",
  jurisdiction: "ES",
  subject: regionalCreditsSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    community: "CL",
    manualYear: 2025,
    folderUrl,
    credits: [
      {
        id: "cl.large-family",
        category: "family",
        title: { es: "Por familia numerosa", en: "Large families" },
        who: {
          es: "Tener el título de familia numerosa de Castilla y León a 31 de diciembre. 1.500 € con cuatro descendientes, 2.500 € con cinco y 1.000 € más por cada uno desde el sexto. 600 € más si tu cónyuge o un descendiente tiene una discapacidad del 65 % o más. En declaraciones separadas se reparte a partes iguales.",
          en: "Holding Castilla y León's large-family title on 31 December. 1,500 € with four children, 2,500 € with five and 1,000 € more for each from the sixth. 600 € more if your spouse or a child has a disability of 65% or more. On separate returns it is split equally.",
        },
        amount: {"kind": "fixed", "amountMinor": 60000},
        page: "familia-numerosa",
      },
      {
        id: "cl.birth",
        category: "family",
        title: { es: "Por nacimiento o adopción de hijos", en: "Birth or adoption of children" },
        who: {
          es: "El año del nacimiento o la adopción: 1.010 € por el primer hijo, 1.475 € por el segundo y 2.351 € por el tercero o siguientes; 1.420 €, 2.070 € y 3.300 € en municipios de hasta 5.000 habitantes. El doble si el hijo tiene una discapacidad del 33 % o más. En declaraciones separadas, cada progenitor aplica la mitad.",
          en: "The year of the birth or adoption: 1,010 € for the first child, 1,475 € for the second and 2,351 € for the third or later; 1,420 €, 2,070 € and 3,300 € in municipalities of up to 5,000 people. Double if the child has a disability of 33% or more. On separate returns each parent takes half.",
        },
        amount: {"kind": "fixed", "amountMinor": 101000, "per": "newborn"},
        shared: true,
        page: "nacimiento-adopcion-hijos",
      },
      {
        id: "cl.multiple-births",
        category: "family",
        title: { es: "Por partos o adopciones múltiples", en: "Multiple births or adoptions" },
        who: {
          es: "Parto o adopción de dos o más hijos a la vez: el 100 % de la deducción por nacimiento si son tres o más. Además, 901 € en cada uno de los dos años siguientes.",
          en: "A birth or adoption of two or more children at once: 100% of the birth credit if there are three or more. Also 901 € in each of the two following years.",
        },
        amount: {"kind": "formula", "text": {"es": "50 % de la deducción por nacimiento o adopción si son dos hijos", "en": "50% of the birth or adoption credit if there are two children"}},
        page: "partos-adopciones-multiples",
      },
      {
        id: "cl.adoption-costs",
        category: "family",
        title: { es: "Por gastos de adopción", en: "Adoption costs" },
        who: {
          es: "Por cada adopción en el año de un hijo que da derecho al mínimo por descendientes. 3.625 € si la adopción es internacional. No se aplica si recibes una ayuda análoga de la Junta.",
          en: "For each adoption in the year of a child who gives the right to the allowance for descendants. 3,625 € for an international adoption. It does not apply if you receive similar aid from the Junta.",
        },
        amount: {"kind": "fixed", "amountMinor": 78400},
        page: "gastos-adopcion",
      },
      {
        id: "cl.childcare",
        category: "family",
        title: { es: "Por cuidado de hijos menores", en: "Care of young children" },
        who: {
          es: "Hijos de menos de 4 años a 31 de diciembre, cuando los dos progenitores estáis de alta en la Seguridad Social por una actividad. En guardería inscrita en Castilla y León, el 100 % de lo pagado por meses completos, hasta 1.320 €.",
          en: "Children under 4 on 31 December, when both parents are registered with Social Security for an activity. At a nursery registered in Castilla y León, 100% of what you pay for whole months, up to 1,320 €.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "lo pagado a la persona empleada de hogar que los cuida", "en": "what you pay the household worker who looks after them"}, "maxMinor": 32200},
        netBaseLimitMinor: 1890000,
        page: "cuidado-hijos-menores",
      },
      {
        id: "cl.home-help",
        category: "family",
        title: { es: "Por cuotas a la Seguridad Social de empleados del hogar", en: "Social Security contributions for a household worker" },
        who: {
          es: "Tener un hijo de menos de 4 años que da derecho al mínimo por descendientes.",
          en: "Having a child under 4 who gives the right to the allowance for descendants.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "las cuotas que pagas por esa persona", "en": "the contributions you pay for that person"}, "maxMinor": 30000},
        netBaseLimitMinor: 1890000,
        page: "cuotas-seguridad-social-empleados-hogar",
      },
      {
        id: "cl.disability",
        category: "other",
        title: { es: "Por contribuyentes con discapacidad", en: "Taxpayers with a disability" },
        who: {
          es: "Con 65 años o más y una discapacidad del 33 % o más, o con menos de 65 y una del 65 % o más. 656 € con 65 años o más y una discapacidad del 65 % o más. Sin usar residencias públicas o concertadas de la comunidad.",
          en: "At 65 or over with a disability of 33% or more, or under 65 with one of 65% or more. 656 € at 65 or over with a disability of 65% or more. Without using the community's public or publicly funded care homes.",
        },
        amount: {"kind": "fixed", "amountMinor": 30000},
        netBaseLimitMinor: 1890000,
        page: "contribuyentes-discapacidad",
      },
      {
        id: "cl.rural-home-young",
        category: "housing",
        title: { es: "Por adquisición o rehabilitación de vivienda habitual por jóvenes en el medio rural", en: "Buying or renovating a home in a rural area when young" },
        who: {
          es: "Tener menos de 36 años y comprar o rehabilitar tu vivienda habitual, de menos de 150.000 €, en un municipio de hasta 10.000 habitantes, o de 3.000 si está a menos de 30 km de la capital de provincia.",
          en: "Being under 36 and buying or renovating your home, worth less than 150,000 €, in a municipality of up to 10,000 people, or 3,000 if it is under 30 km from the provincial capital.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo pagado en el año", "en": "what you paid in the year"}, "basisMaxMinor": 1000000},
        maxAge: 35,
        ageIsOnlyRoute: true,
        netBaseLimitMinor: 1890000,
        page: "adquisicion-rehabilitacion-vivienda-habitual-jovenes-rural",
      },
      {
        id: "cl.subsidised-works",
        category: "housing",
        title: { es: "Por actuaciones de rehabilitación subvencionadas en el marco de planes estatales o autonómicos de vivienda destinadas a la mejora de la eficiencia energética, la sostenibilidad y la adecuación a la discapacidad de la vivienda habitual", en: "Subsidised works for energy efficiency, sustainability or accessibility at home" },
        who: {
          es: "Obras subvencionadas en tu vivienda habitual en Castilla y León: paneles solares, instalaciones térmicas, ahorro de agua o accesibilidad.",
          en: "Subsidised works on your home in Castilla y León: solar panels, heating installations, water saving or accessibility.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo invertido en las obras", "en": "the cost of the works"}, "basisMaxMinor": 2000000},
        page: "actuaciones-rehabilitacion-subvencionadas",
      },
      {
        id: "cl.rural-rental-works",
        category: "housing",
        title: { es: "Por rehabilitación de viviendas en el medio rural destinadas a su alquiler", en: "Renovating rural homes to let them" },
        who: {
          es: "Viviendas en municipios de hasta 10.000 habitantes, o de 3.000 si están a menos de 30 km de la capital de provincia, alquiladas u ofrecidas en alquiler durante cinco años por 300 € al mes como máximo.",
          en: "Homes in municipalities of up to 10,000 people, or 3,000 if under 30 km from the provincial capital, let or offered for rent for five years at 300 € a month at most.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo invertido en la rehabilitación", "en": "the cost of the renovation"}, "basisMaxMinor": 2000000},
        page: "rehabilitacion-viviendas-medio-rural-destinadas-alquiler",
      },
      {
        id: "cl.rent",
        category: "housing",
        title: { es: "Por arrendamiento de vivienda habitual por jóvenes", en: "Rent of your home when young" },
        who: {
          es: "Tener menos de 36 años y ser titular del contrato. 25 % y hasta 612 € en municipios de hasta 10.000 habitantes, o de 3.000 si están a menos de 30 km de la capital de provincia. Las ayudas públicas al alquiler se restan.",
          en: "Being under 36 and the tenant on the contract. 25% and up to 612 € in municipalities of up to 10,000 people, or 3,000 if under 30 km from the provincial capital. Public rent aid is taken off.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "lo pagado por el alquiler", "en": "the rent paid"}, "fact": "home-rent", "maxMinor": 45900},
        maxAge: 35,
        ageIsOnlyRoute: true,
        netBaseLimitMinor: 1890000,
        page: "arrendamiento-vivienda-habitual-jovenes",
      },
      {
        id: "cl.entrepreneurship",
        category: "investment",
        title: { es: "Para el fomento de emprendimiento", en: "Backing new businesses" },
        who: {
          es: "Sociedad con domicilio social y fiscal en Castilla y León que crea empleo y lo mantiene tres años. Tu participación está entre el 0,5 % y el 45 % y se mantiene tres años.",
          en: "A company with its registered office and tax domicile in Castilla y León that creates jobs and keeps them three years. Your stake is between 0.5% and 45% and is kept three years.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "lo invertido en el año", "en": "the amount invested in the year"}, "maxMinor": 1000000},
        page: "fomento-emprendimiento",
      },
      {
        id: "cl.heritage-works",
        category: "other",
        title: { es: "Por cantidades invertidas en la recuperación del patrimonio histórico, cultural y natural de Castilla y León", en: "Restoring the historic, cultural and natural heritage of Castilla y León" },
        who: {
          es: "Ser titular de un inmueble declarado o inventariado como bien de interés cultural, o de un bien natural en un espacio protegido o de la Red Natura 2000, y restaurarlo con autorización. Junto con las otras dos deducciones por donaciones e inversiones en patrimonio, lo que cuenta no pasa del 10 % de tu base liquidable.",
          en: "Owning a property listed or inventoried as cultural heritage, or a natural asset in a protected area or the Natura 2000 network, and restoring it with authorisation. Together with the other two credits for gifts and heritage, what counts stops at 10% of your taxable base.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo invertido en la restauración", "en": "the cost of the restoration"}},
        netBaseLimitMinor: 1890000,
        page: "cantidades-invertidas-recuperacion-patrimonio-historico-natural",
      },
      {
        id: "cl.donations-heritage",
        category: "donations",
        title: { es: "Por cantidades donadas a fundaciones de Castilla y León y para la recuperación del patrimonio histórico, cultural y natural", en: "Gifts to foundations of Castilla y León and for its heritage" },
        who: {
          es: "Donaciones para rehabilitar el patrimonio histórico, cultural o natural de Castilla y León, o a fundaciones culturales, asistenciales o ecológicas inscritas en su registro. Junto con las otras dos deducciones por donaciones e inversiones en patrimonio, lo que cuenta no pasa del 10 % de tu base liquidable.",
          en: "Gifts to restore the historic, cultural or natural heritage of Castilla y León, or to cultural, welfare or environmental foundations on its register. Together with the other two credits for gifts and heritage, what counts stops at 10% of your taxable base.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo donado", "en": "the gifts"}},
        page: "cantidades-donadas-fundaciones-cyl-recuperacion-patrimonio",
      },
      {
        id: "cl.donations-research",
        category: "donations",
        title: { es: "Por cantidades donadas para el fomento de la investigación, el desarrollo y la innovación", en: "Gifts for research, development and innovation" },
        who: {
          es: "Donaciones a universidades públicas de la comunidad y a fundaciones o instituciones de investigación e innovación empresarial, para proyectos en Castilla y León. Junto con las otras dos deducciones por donaciones e inversiones en patrimonio, lo que cuenta no pasa del 10 % de tu base liquidable.",
          en: "Gifts to the community's public universities and to foundations or bodies for business research and innovation, for projects in Castilla y León. Together with the other two credits for gifts and heritage, what counts stops at 10% of your taxable base.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo donado", "en": "the gifts"}},
        page: "cantidades-donadas-fomento-investigacion-desarrollo-innov_",
      },
      {
        id: "cl.electric-car",
        category: "other",
        title: { es: "Para el fomento de la movilidad sostenible", en: "Sustainable mobility" },
        who: {
          es: "Comprar un turismo nuevo eléctrico puro, de autonomía extendida o híbrido enchufable con más de 40 km en eléctrico, de 40.000 € o menos con impuestos, que no usas en tu actividad y mantienes cuatro años. La factura va a tu nombre.",
          en: "Buying a new car that is fully electric, range-extended or a plug-in hybrid with more than 40 km of electric range, at 40,000 € or less with taxes, not used in your activity and kept four years. The invoice is in your name.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "el precio del vehículo", "en": "the price of the vehicle"}, "maxMinor": 400000},
        page: "fomento-movilidad-sostenible",
      },
      {
        id: "cl.new-build-home",
        category: "housing",
        title: { es: "Por adquisición de vivienda de nueva construcción para residencia habitual", en: "Buying a newly built home to live in" },
        who: {
          es: "Solo para tu primera vivienda, de nueva construcción en Castilla y León, con el visado del proyecto fechado entre el 1 de septiembre de 2011 y el 31 de diciembre de 2012. Se aplica el año del pago y los cuatro siguientes.",
          en: "Only for your first home, newly built in Castilla y León, with the project's approval dated between 1 September 2011 and 31 December 2012. It applies in the year of payment and the four after it.",
        },
        amount: {"kind": "percent", "percent": 7.5, "of": {"es": "lo pagado en el año", "en": "what you paid in the year"}, "basisMaxMinor": 904000},
        page: "adquisicion-vivienda-nueva-construccion-residencia-habitual",
      },
    ],
  },
  sources: [
    {
      title: "Manual práctico de Renta 2025. Parte 2. Deducciones autonómicas: Comunidad de Castilla y León",
      publisher: "Agencia Tributaria",
      url: `${folderUrl}.html`,
      consultedOn,
    },
  ],
  assumptions: regionalCreditsAssumptions,
  status: "reviewed",
  pendingLegalBasis: regionalCreditsPending,
};
