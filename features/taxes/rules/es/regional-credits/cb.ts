import type { RegionalCreditsValue } from "@/features/taxes/regional-credits";
import type { TaxRule } from "@/features/taxes/rules/types";
import { regionalCreditsAssumptions, regionalCreditsPending, regionalCreditsSubject } from "@/features/taxes/rules/es/regional-credits/shared";

const consultedOn = "2026-12-10";
const folderUrl =
  "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-cantabria";

/**
 * Cantabria: the twenty-one credits of the 2025 manual, in its order.
 * Its rent credit has no income limit on the official page. Where a limit exists it is on the base minus the
 * personal and family allowance.
 */
export const regionalCreditsCb2026: TaxRule<RegionalCreditsValue> = {
  id: "es.irpf.regional-credits.cb.2026",
  jurisdiction: "ES",
  subject: regionalCreditsSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    community: "CB",
    manualYear: 2025,
    folderUrl,
    credits: [
      {
        id: "cb.rent",
        category: "housing",
        title: { es: "Por arrendamiento de vivienda habitual por jóvenes, mayores y personas con discapacidad", en: "Rent of your home for the young, the elderly and people with a disability" },
        who: {
          es: "Tener menos de 36 años, 65 o más, o una discapacidad del 65 % o más, con un alquiler que supera el 10 % de tu renta, pagado con factura o recibo y nunca en efectivo. Hasta 600 € en declaración conjunta.",
          en: "Being under 36, 65 or over, or having a disability of 65% or more, with a rent above 10% of your income, paid with an invoice or receipt and never in cash. Up to 600 € on a joint return.",
        },
        amount: {"kind": "percent", "percent": 10, "of": {"es": "lo pagado por el alquiler", "en": "the rent paid"}, "fact": "home-rent", "maxMinor": 30000, "minRentSharePercent": 10},
        maxAge: 35,
        page: "arrendamiento-vivienda-habitual-jovenes-mayores-discapacidad",
      },
      {
        id: "cb.family-care",
        category: "family",
        title: { es: "Por cuidado de familiares", en: "Caring for relatives" },
        who: {
          es: "100 € por cada descendiente menor de 3 años, ascendiente mayor de 70, o ascendiente, descendiente, cónyuge o hermano con una discapacidad del 65 % o más, que convive contigo más de 183 días y tiene rentas de hasta 6.000 € (12.600 € con discapacidad). 200 € por un menor de 3 años con discapacidad.",
          en: "100 € for each child under 3, parent or grandparent over 70, or parent, child, spouse or sibling with a disability of 65% or more, who lives with you more than 183 days and has income up to 6,000 € (12,600 € with a disability). 200 € for a child under 3 with a disability.",
        },
        amount: {"kind": "fixed", "amountMinor": 10000},
        page: "cuidado-familiares",
      },
      {
        id: "cb.home-works",
        category: "housing",
        title: { es: "Por obras de mejora", en: "Improvement works" },
        who: {
          es: "Obras de rehabilitación, eficiencia energética, instalaciones, accesibilidad o telecomunicaciones en una vivienda de tu propiedad en Cantabria o en su edificio, pagadas sin efectivo. No cuentan garajes ni jardines. Hasta 1.500 € en conjunta; 500 € más con una discapacidad del 65 % o más.",
          en: "Rehabilitation, energy efficiency, installations, accessibility or telecommunications works on a home you own in Cantabria or its building, not paid in cash. Garages and gardens do not count. Up to 1,500 € on a joint return; 500 € more with a disability of 65% or more.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo pagado por las obras", "en": "the cost of the works"}, "maxMinor": 100000},
        page: "obras-mejora",
      },
      {
        id: "cb.donations",
        category: "donations",
        title: { es: "Por donativos a fundaciones o al Fondo Cantabria Coopera o a Asociaciones que persigan entre sus fines el apoyo a personas con discapacidad", en: "Gifts to foundations, to the Fondo Cantabria Coopera or to associations that support people with a disability" },
        who: {
          es: "15 % de lo donado a fundaciones inscritas de Cantabria y a asociaciones de apoyo a personas con discapacidad, y 12 % de lo donado al Fondo Cantabria Coopera. Lo donado cuenta hasta el 10 % de tu base liquidable, junto con los demás donativos.",
          en: "15% of gifts to registered foundations of Cantabria and to associations supporting people with a disability, and 12% of gifts to the Fondo Cantabria Coopera. Gifts count up to 10% of your taxable base, together with your other gifts.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo donado", "en": "the gifts"}},
        page: "donativos-fundaciones-fondo-cantabria-coopera-disc",
      },
      {
        id: "cb.foster-care",
        category: "family",
        title: { es: "Por acogimiento familiar de menores", en: "Fostering children" },
        who: {
          es: "240 € por cada menor acogido a la vez, hasta 1.200 €, en un acogimiento decidido por el organismo de protección, sin parentesco con el menor ni adopción. En pareja se reparte a partes iguales.",
          en: "240 € for each child fostered at the same time, up to 1,200 €, in a placement decided by the child-protection body, with no kinship with the child and no adoption. Couples split it equally.",
        },
        amount: {"kind": "fixed", "amountMinor": 24000},
        page: "acogimiento-familiar-menores",
      },
      {
        id: "cb.new-companies",
        category: "investment",
        title: { es: "Por inversión en la adquisición de acciones y participaciones sociales de nuevas entidades o de reciente creación", en: "Investment in shares of new or recently created companies" },
        who: {
          es: "Pyme con domicilio y actividad en Cantabria. Tu participación no pasa del 40 %, la mantienes tres años y no ejerces funciones ejecutivas.",
          en: "A small or medium company based and active in Cantabria. Your stake stays at 40% or under, you keep it three years and you hold no executive role.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo invertido en el año", "en": "the amount invested in the year"}, "maxMinor": 100000},
        page: "inversion-adquisicion-acciones-particip-nuevas-reciente",
      },
      {
        id: "cb.health-costs",
        category: "other",
        title: { es: "Por gastos de enfermedad", en: "Health costs" },
        who: {
          es: "Gastos y honorarios sanitarios tuyos y de tu familia por enfermedad, salud dental, embarazo, nacimiento, accidentes o invalidez, que no cubre la sanidad pública ni un seguro, con factura y sin efectivo. Hasta 700 € en conjunta; 100 € más con una discapacidad del 65 % o más.",
          en: "Health costs and fees for you and your family for illness, dental care, pregnancy, birth, accidents or invalidity, not covered by public health or insurance, with an invoice and not in cash. Up to 700 € on a joint return; 100 € more with a disability of 65% or more.",
        },
        amount: {"kind": "percent", "percent": 10, "of": {"es": "esos gastos", "en": "those costs"}, "maxMinor": 50000},
        netBaseLimitMinor: 2294600,
        page: "gastos-enfermedad",
      },
      {
        id: "cb.nursery",
        category: "family",
        title: { es: "Por gastos de guardería", en: "Nursery costs" },
        who: {
          es: "Guardería de hijos menores de 3 años, con factura a tu nombre y sin efectivo. Hasta 300 € al año por hijo. No se suma a la de guardería en municipios en riesgo de despoblamiento.",
          en: "Nursery for children under 3, with an invoice in your name and not in cash. Up to 300 € a year per child. It cannot be added to the nursery credit for municipalities at risk of depopulation.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo pagado a la guardería", "en": "the nursery fees"}, "maxMinor": 30000},
        page: "gastos-guarderia",
      },
      {
        id: "cb.single-parent",
        category: "family",
        title: { es: "Para familias monoparentales", en: "Single-parent families" },
        who: {
          es: "Estar separado legalmente o sin vínculo matrimonial y convivir con tus hijos menores, o mayores con incapacidad judicial.",
          en: "Being legally separated or unmarried and living with your minor children, or adult children under a court incapacity order.",
        },
        amount: {"kind": "fixed", "amountMinor": 20000},
        netBaseLimitMinor: 3148500,
        page: "familias-monoparentales",
      },
      {
        id: "cb.birth",
        category: "family",
        title: { es: "Por nacimiento o adopción de hijos", en: "Birth or adoption of children" },
        who: {
          es: "1.400 € por cada hijo nacido o adoptado desde el 1 de enero de 2024, el año del nacimiento o adopción y los dos siguientes. En declaración individual, la mitad para cada progenitor. No se suma a la de cuidado de familiares, salvo por discapacidad.",
          en: "1,400 € for each child born or adopted since 1 January 2024, in the year of the birth or adoption and the two after it. On single returns, half for each parent. It cannot be added to the credit for caring for relatives, except for a disability.",
        },
        amount: {"kind": "fixed", "amountMinor": 140000, "per": "recent-child"},
        shared: true,
        page: "nacimiento-adopcion-hijos",
      },
      {
        id: "cb.rent-depopulation",
        category: "housing",
        title: { es: "Por arrendamiento de vivienda situada en municipios afectados por riesgo de despoblamiento en Cantabria que constituya o vaya a constituir la vivienda habitual del arrendatario (deducción para el arrendatario)", en: "Rent of a home in a municipality at risk of depopulation (tenants)" },
        who: {
          es: "Alquilar tu vivienda habitual en un municipio en riesgo de despoblamiento de Cantabria, pagando sin efectivo. Hasta 1.200 € en conjunta. No se suma a la de alquiler para jóvenes, mayores y personas con discapacidad por la misma vivienda.",
          en: "Renting your home in a municipality of Cantabria at risk of depopulation, not paying in cash. Up to 1,200 € on a joint return. It cannot be added to the rent credit for the young, the elderly and people with a disability for the same home.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "lo pagado por el alquiler", "en": "the rent paid"}, "maxMinor": 60000},
        page: "arrendamiento-viviendas-situadas-municipios-afectados-despoblamiento",
      },
      {
        id: "cb.nursery-depopulation",
        category: "family",
        title: { es: "Por gastos de guardería para contribuyentes que tengan su residencia habitual en municipios afectados por riesgo de despoblamiento en Cantabria", en: "Nursery costs for residents of municipalities at risk of depopulation" },
        who: {
          es: "Vivir en un municipio en riesgo de despoblamiento de Cantabria y pagar la guardería de hijos menores de 3 años sin efectivo. Hasta 600 € al año por hijo.",
          en: "Living in a municipality of Cantabria at risk of depopulation and paying the nursery of children under 3 other than in cash. Up to 600 € a year per child.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "lo pagado a la guardería", "en": "the nursery fees"}, "maxMinor": 60000},
        page: "gastos-guarderia-contribytes-residencia-municipios-despoblamiento",
      },
      {
        id: "cb.move-depopulation",
        category: "other",
        title: { es: "Por los gastos ocasionados al trasladar la residencia habitual a un municipio afectado por riesgo de despoblamiento en Cantabria por motivos laborales por cuenta ajena o por cuenta propia", en: "Moving your home to a municipality at risk of depopulation to work, employed or self-employed" },
        who: {
          es: "El año del traslado y el siguiente, si te trasladas por trabajo a un municipio en riesgo de despoblamiento de Cantabria y permaneces cuatro años. No pasa de la parte autonómica de la cuota que corresponde a tus rendimientos del trabajo y de actividades.",
          en: "The year of the move and the next, if you move for work to a municipality of Cantabria at risk of depopulation and stay four years. It stops at the community's share of the tax on your income from work and business.",
        },
        amount: {"kind": "fixed", "amountMinor": 50000},
        page: "gastos-traslado-residencia-municipio-afectado-despoblamiento",
      },
      {
        id: "cb.study-travel-depopulation",
        category: "education",
        title: { es: "Por gastos de traslado por razón de estudios en municipios afectados por riesgo de despoblamiento en Cantabria", en: "Travel costs for studies from municipalities at risk of depopulation" },
        who: {
          es: "Vivir en un municipio en riesgo de despoblamiento de Cantabria y tener hijos menores de 25 años, con rentas de hasta 8.000 €, que estudian bachillerato, formación profesional o universidad fuera del municipio. Hasta 200 € por hijo.",
          en: "Living in a municipality of Cantabria at risk of depopulation with children under 25, with income up to 8,000 €, who study upper-secondary, vocational or university courses outside the municipality. Up to 200 € per child.",
        },
        amount: {"kind": "full", "of": {"es": "los gastos de traslado", "en": "the travel costs"}, "maxMinor": 20000},
        page: "gastos-traslado-razon-estudios-municipios-despoblamiento",
      },
      {
        id: "cb.residence-depopulation",
        category: "other",
        title: { es: "Por residencia habitual en un municipio afectado por riesgo de despoblamiento en Cantabria", en: "Living in a municipality at risk of depopulation" },
        who: {
          es: "Tener menos de 40 años y vivir todo el año en un municipio en riesgo de despoblamiento de Cantabria.",
          en: "Being under 40 and living all year in a municipality of Cantabria at risk of depopulation.",
        },
        amount: {"kind": "formula", "text": {"es": "20 % de tu cuota íntegra autonómica, hasta 500 €", "en": "20% of the community's tax, up to 500 €"}},
        maxAge: 39,
        ageIsOnlyRoute: true,
        page: "residencia-habitual-municipio-afectado-riesgo-despoblamiento",
      },
      {
        id: "cb.social-economy",
        category: "investment",
        title: { es: "Por inversiones o donaciones a entidades de la Economía Social establecidas en Cantabria", en: "Investments in or gifts to social-economy bodies established in Cantabria" },
        who: {
          es: "20 % de lo invertido para ser socio, 50 % de lo donado para actividades económicas y 25 % de lo donado para el fomento de esas entidades. La entidad tiene domicilio fiscal en Cantabria y una persona contratada; tu participación no pasa del 40 % y se conserva cinco años.",
          en: "20% of what you invest to become a member, 50% of gifts for economic activities and 25% of gifts to promote those bodies. The body has its tax address in Cantabria and one employee; your stake stays at 40% or under and is kept five years.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "lo invertido para ser socio", "en": "what you invest to become a member"}, "maxMinor": 300000},
        page: "inversiones-donaciones-entidades-economia-social",
      },
      {
        id: "cb.education",
        category: "education",
        title: { es: "Por gastos de educación", en: "Education costs" },
        who: {
          es: "El coste de los libros de texto de la enseñanza obligatoria y el 15 % de las clases extraescolares de idiomas en esa etapa, con factura y sin efectivo. Hasta 200 € por unidad familiar; en declaración individual, la mitad para cada progenitor.",
          en: "The cost of textbooks for compulsory schooling and 15% of after-school language lessons at that stage, with an invoice and not in cash. Up to 200 € per family unit; on single returns, half for each parent.",
        },
        amount: {"kind": "full", "of": {"es": "los libros de texto", "en": "the textbooks"}, "maxMinor": 20000},
        shared: true,
        page: "gastos-educacion",
      },
      {
        id: "cb.household-help",
        category: "family",
        title: { es: "Por ayuda doméstica", en: "Household help" },
        who: {
          es: "Tener a una persona empleada de hogar afiliada en Cantabria y, además, hijos menores con rentas de los dos progenitores, una familia monoparental con rentas, o 75 años o más.",
          en: "Employing a household worker registered in Cantabria and, in addition, having minor children with both parents earning, a single-parent family with earnings, or being 75 or over.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "la cotización anual a la Seguridad Social", "en": "the yearly Social Security contributions"}, "maxMinor": 30000},
        page: "ayuda-domestica",
      },
      {
        id: "cb.newcomers-investment",
        category: "investment",
        title: { es: "Por inversiones de nuevos contribuyentes procedentes del extranjero", en: "Investments by new taxpayers arriving from abroad" },
        who: {
          es: "No haber residido en España en los cinco años anteriores, trasladar tu residencia a Cantabria y mantenerla, junto con la inversión, seis años. Cuentan inmuebles que no son vivienda y valores, con una participación de hasta el 40 % y sin funciones ejecutivas ni relación laboral.",
          en: "Not having lived in Spain in the five previous years, moving your home to Cantabria and keeping it, with the investment, six years. Property other than housing and securities count, with a stake of up to 40% and no executive role or employment.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "el valor de adquisición, sin intereses", "en": "the purchase value, interest excluded"}},
        page: "inversiones-nuevos-contribuyentes-procedentes-extranjero",
      },
      {
        id: "cb.newcomers-costs",
        category: "other",
        title: { es: "Para compensar los gastos de desplazamiento y permanencia de nuevos residentes en Cantabria", en: "Travel and settling-in costs of new residents of Cantabria" },
        who: {
          es: "Venir de otra comunidad sin haber residido en Cantabria en los cuatro años anteriores y mantener aquí la residencia tres años. El año del traslado y los tres siguientes. 25 % y hasta 1.500 € al año si el traslado es por trabajo.",
          en: "Coming from another community without having lived in Cantabria in the four previous years, and keeping your home here three years. The year of the move and the three after it. 25% and up to 1,500 € a year if the move is for work.",
        },
        amount: {"kind": "percent", "percent": 10, "of": {"es": "esos gastos", "en": "those costs"}, "maxMinor": 100000},
        page: "compensar-gastos-desplazamiento-permanencia-nuevos-residentes",
      },
      {
        id: "cb.empty-homes",
        category: "housing",
        title: { es: "Por el arrendamiento de viviendas vacías", en: "Letting empty homes" },
        who: {
          es: "500 € por cada vivienda vacía, hasta tres, el año en que firmas el contrato: tuya o en usufructo desde al menos un año antes, con un contrato de tres años o más, un alquiler de hasta 1.000 € al mes y un inquilino que no es tu cónyuge ni un pariente hasta el tercer grado.",
          en: "500 € for each empty home, up to three, in the year you sign the contract: owned or held in usufruct for at least a year before, with a contract of three years or more, a rent of up to 1,000 € a month and a tenant who is not your spouse or a relative up to the third degree.",
        },
        amount: {"kind": "fixed", "amountMinor": 50000},
        page: "arrendamiento-viviendas-vacias",
      },
    ],
  },
  sources: [
    {
      title: "Manual práctico de Renta 2025. Parte 2. Deducciones autonómicas: Comunidad Autónoma de Cantabria",
      publisher: "Agencia Tributaria",
      url: `${folderUrl}.html`,
      consultedOn,
    },
  ],
  assumptions: regionalCreditsAssumptions,
  status: "reviewed",
  pendingLegalBasis: regionalCreditsPending,
};
