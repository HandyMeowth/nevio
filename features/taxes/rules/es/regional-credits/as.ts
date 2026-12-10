import type { RegionalCreditsValue } from "@/features/taxes/regional-credits";
import type { TaxRule } from "@/features/taxes/rules/types";
import { regionalCreditsAssumptions, regionalCreditsPending, regionalCreditsSubject } from "@/features/taxes/rules/es/regional-credits/shared";

const consultedOn = "2026-12-10";
const folderUrl =
  "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-principado-asturias";

/**
 * Principado de Asturias: the twenty-seven credits of the 2025 manual, in its order.
 * Its usual income limit is 35,000 EUR of general base plus savings base on a single return; a few keep 26,000 EUR.
 * Many amounts rise in municipalities at risk of depopulation, which NEVIO does not know: the general amount is kept.
 */
export const regionalCreditsAs2026: TaxRule<RegionalCreditsValue> = {
  id: "es.irpf.regional-credits.as.2026",
  jurisdiction: "ES",
  subject: regionalCreditsSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    community: "AS",
    manualYear: 2025,
    folderUrl,
    credits: [
      {
        id: "as.foster-elderly",
        category: "family",
        title: { es: "Por acogimiento no remunerado de mayores de 65 años", en: "Unpaid care at home of people over 65" },
        who: {
          es: "Por cada persona mayor de 65 años que convive contigo más de 183 días al año, sin contraprestación ni ayudas del Principado, y que no es pariente hasta el tercer grado.",
          en: "For each person over 65 who lives with you more than 183 days a year, unpaid and without aid from the Principado, and who is not a relative up to the third degree.",
        },
        amount: {"kind": "fixed", "amountMinor": 50000},
        baseLimitMinor: 2600000,
        page: "acogimiento-no-remunerado-mayores-65-anos",
      },
      {
        id: "as.home-disability",
        category: "housing",
        title: { es: "Por adquisición o adecuación de la vivienda habitual para contribuyentes con discapacidad", en: "Buying or adapting a home with a disability" },
        who: {
          es: "Tener tú, o un familiar que convive contigo más de 183 días al año con rentas de hasta 35.000 €, una discapacidad del 65 % o más.",
          en: "You, or a relative who lives with you more than 183 days a year with income up to 35,000 €, having a disability of 65% or more.",
        },
        amount: {"kind": "percent", "percent": 3, "of": {"es": "lo pagado por la compra o la adecuación", "en": "what you paid to buy or adapt it"}, "basisMaxMinor": 1500000},
        page: "adquisicion-adecuacion-vivienda-habitual-contribuyentes-discapacidad",
      },
      {
        id: "as.protected-home",
        category: "housing",
        title: { es: "Por inversión en vivienda habitual que tenga la consideración de protegida", en: "Investing in a protected home" },
        who: {
          es: "Comprar o rehabilitar tu vivienda habitual calificada como protegida, con factura. Hasta 5.000 € el año de la operación y 1.000 € en los siguientes.",
          en: "Buying or renovating your home officially classed as protected, with an invoice. Up to 5,000 € in the year of the operation and 1,000 € in later ones.",
        },
        amount: {"kind": "full", "of": {"es": "lo gastado en la compra o la rehabilitación", "en": "what you spent on buying or renovating"}, "maxMinor": 500000},
        page: "inversion-vivienda-habitual-que-tenga-protegida",
      },
      {
        id: "as.rent",
        category: "housing",
        title: { es: "Por arrendamiento de vivienda habitual", en: "Rent of your home" },
        who: {
          es: "Ser titular del contrato. También 30 % y hasta 1.500 € en familias numerosas o monoparentales, para víctimas de violencia de género y en concejos en riesgo de despoblamiento. Entre varios contribuyentes, el máximo se reparte a partes iguales.",
          en: "Being the tenant on the contract. Also 30% and up to 1,500 € for large or single-parent families, for victims of gender-based violence and in municipalities at risk of depopulation. Several taxpayers split the ceiling equally.",
        },
        amount: {"kind": "percent", "percent": 10, "of": {"es": "lo pagado por el alquiler", "en": "the rent paid"}, "fact": "home-rent", "maxMinor": 50000, "young": {"maxAge": 35, "percent": 30, "maxMinor": 150000}},
        baseLimitMinor: 3500000,
        page: "arrendamiento-vivienda-habitual",
      },
      {
        id: "as.international-adoption",
        category: "family",
        title: { es: "Por adopción internacional de menores", en: "International adoption of children" },
        who: {
          es: "Por cada hijo adoptado en el año mediante adopción internacional que convive contigo. En declaraciones separadas se reparte a partes iguales.",
          en: "For each child adopted in the year through international adoption who lives with you. On separate returns it is split equally.",
        },
        amount: {"kind": "fixed", "amountMinor": 150000},
        page: "adopcion-internacional-menores",
      },
      {
        id: "as.multiple-births",
        category: "family",
        title: { es: "Por partos múltiples o por dos o más adopciones constituidas en la misma fecha", en: "Multiple births, or two or more adoptions on the same date" },
        who: {
          es: "Por cada hijo de un parto múltiple o de adopciones de la misma fecha que convive contigo a 31 de diciembre. En declaraciones separadas se reparte a partes iguales.",
          en: "For each child of a multiple birth or of adoptions on the same date who lives with you on 31 December. On separate returns it is split equally.",
        },
        amount: {"kind": "fixed", "amountMinor": 100000},
        page: "partos-multiples-dos-adopciones-constituidas-fecha",
      },
      {
        id: "as.large-family",
        category: "family",
        title: { es: "Para familias numerosas", en: "Large families" },
        who: {
          es: "Tener el título de familia numerosa. 2.000 € en categoría especial. Las familias equiparadas a la categoría general solo tienen derecho con una base de hasta 35.000 € en individual.",
          en: "Holding the large-family title. 2,000 € in the special category. Families treated as the general category qualify only with a base of up to 35,000 € on a single return.",
        },
        amount: {"kind": "fixed", "amountMinor": 100000},
        page: "familias-numerosas",
      },
      {
        id: "as.single-parent",
        category: "family",
        title: { es: "Para familias monoparentales", en: "Single-parent families" },
        who: {
          es: "Tener descendientes a tu cargo que conviven contigo y no tienen rentas de más de 8.000 €. No se aplica con custodia compartida. La base, más las pensiones de alimentos exentas, no pasa de 45.000 €.",
          en: "Having dependent children who live with you and have no income above 8,000 €. It does not apply with shared custody. The base, plus exempt maintenance payments, stays at 45,000 € or under.",
        },
        amount: {"kind": "fixed", "amountMinor": 50000},
        baseLimitMinor: 4500000,
        page: "familias-monoparentales",
      },
      {
        id: "as.foster-children",
        category: "family",
        title: { es: "Por acogimiento familiar de menores", en: "Foster care of children" },
        who: {
          es: "Por cada menor en acogimiento urgente, temporal o permanente, no preadoptivo, que convive contigo 183 días o más. 250 € si convive más de 90 días y menos de 183.",
          en: "For each child in urgent, temporary or permanent foster care, not pre-adoptive, who lives with you 183 days or more. 250 € if they live with you more than 90 days and fewer than 183.",
        },
        amount: {"kind": "fixed", "amountMinor": 50000},
        page: "acogimiento-familiar-menores",
      },
      {
        id: "as.forest-certification",
        category: "other",
        title: { es: "Por certificación de la gestión forestal sostenible", en: "Certifying sustainable forest management" },
        who: {
          es: "Ser propietario de un monte en Asturias con la certificación. No cuenta la parte subvencionada. Entre copropietarios se reparte a partes iguales.",
          en: "Owning woodland in Asturias with the certification. The subsidised part does not count. Co-owners split it equally.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "lo pagado por la certificación", "en": "the cost of the certification"}, "maxMinor": 100000},
        page: "certificacion-gestion-forestal-sostenible",
      },
      {
        id: "as.nursery",
        category: "family",
        title: { es: "Por gastos de descendientes en centros de cero a tres años", en: "Costs of children at centres for ages zero to three" },
        who: {
          es: "Hasta 500 € por descendiente que convive contigo, menos las ayudas del Principado. 30 %, hasta 1.000 € y con un límite de renta de 35.000 € en un concejo en riesgo de despoblamiento o en crisis demográfica.",
          en: "Up to 500 € per child who lives with you, less aid from the Principado. 30%, up to 1,000 € and with an income limit of 35,000 € in a municipality at risk of depopulation or in demographic crisis.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo pagado al centro", "en": "what you paid the centre"}, "maxMinor": 50000},
        baseLimitMinor: 3500000,
        page: "gastos-descendientes-centros-cero-tres-anos",
      },
      {
        id: "as.school-books",
        category: "education",
        title: { es: "Por adquisición de libros de texto y material escolar", en: "Textbooks and school supplies" },
        who: {
          es: "Libros y material de Primaria y ESO de cada descendiente. En individual, hasta 50 € por hijo con una base de hasta 6.500 €, 37,50 € hasta 10.000 € y 25 € hasta 26.000 €.",
          en: "Books and supplies for each child in primary and compulsory secondary education. On a single return, up to 50 € per child with a base of up to 6,500 €, 37.50 € up to 10,000 € and 25 € up to 26,000 €.",
        },
        amount: {"kind": "full", "of": {"es": "lo pagado por libros y material", "en": "the cost of books and supplies"}, "maxMinor": 5000},
        baseLimitMinor: 2600000,
        page: "adquisicion-libros-texto-material-escolar",
      },
      {
        id: "as.second-child-depopulated",
        category: "family",
        title: { es: "Por nacimiento o adopción de segundo y sucesivos hijos en concejos en riesgo de despoblamiento o en crisis demográfica", en: "Birth or adoption of a second or later child in a municipality at risk of depopulation" },
        who: {
          es: "El año del nacimiento o la adopción de tu segundo hijo o siguientes, si convive contigo y resides en un concejo en riesgo de despoblamiento o en crisis demográfica.",
          en: "The year your second or later child is born or adopted, if the child lives with you and you live in a municipality at risk of depopulation or in demographic crisis.",
        },
        amount: {"kind": "fixed", "amountMinor": 30000},
        baseLimitMinor: 3500000,
        page: "nacimiento-adopcion-segundo-sucesivos-hijos-demografica",
      },
      {
        id: "as.self-employed-depopulated",
        category: "other",
        title: { es: "Para contribuyentes que se establezcan como autónomos en concejos en riesgo de despoblamiento o en crisis demográfica", en: "Setting up as self-employed in a municipality at risk of depopulation" },
        who: {
          es: "Darte de alta como autónomo en Asturias residiendo en un concejo en riesgo de despoblamiento o en crisis demográfica, mantener el alta al menos un año y no haber cesado en la misma actividad en los seis meses anteriores.",
          en: "Registering as self-employed in Asturias while living in a municipality at risk of depopulation or in demographic crisis, staying registered at least a year and not having stopped the same activity in the previous six months.",
        },
        amount: {"kind": "fixed", "amountMinor": 100000},
        baseLimitMinor: 3500000,
        page: "contribuyentes-que-se-establezcan-autonomos-despoblamiento",
      },
      {
        id: "as.public-transport",
        category: "other",
        title: { es: "Por gastos de transporte público para residentes en concejos en riesgo de despoblamiento o en crisis demográfica", en: "Public transport for residents of municipalities at risk of depopulation" },
        who: {
          es: "Residir en un concejo en riesgo de despoblamiento o en crisis demográfica. Además, el 10 % de los gastos de un descendiente que estudia fuera, hasta 300 €.",
          en: "Living in a municipality at risk of depopulation or in demographic crisis. Also 10% of the costs of a child who studies away, up to 300 €.",
        },
        amount: {"kind": "full", "of": {"es": "lo pagado en abonos de transporte", "en": "the cost of travel passes"}, "maxMinor": 10000},
        baseLimitMinor: 3500000,
        page: "gastos-transporte-publico-residentes-concejos-despoblamiento",
      },
      {
        id: "as.research-training",
        category: "education",
        title: { es: "Por gastos de formación en que hayan incurrido los contribuyentes que desarrollen trabajos especialmente cualificados, relacionados directa y principalmente con actividades de investigación y desarrollo, científicas o de carácter técnico", en: "Training costs of people in highly qualified research, scientific or technical work" },
        who: {
          es: "Desarrollar un trabajo especialmente cualificado, ligado directa y principalmente a actividades de investigación y desarrollo, científicas o técnicas.",
          en: "Doing highly qualified work tied directly and mainly to research and development, scientific or technical activities.",
        },
        amount: {"kind": "full", "of": {"es": "los gastos de formación", "en": "the training costs"}, "maxMinor": 200000},
        page: "gastos-formacion-trabajos-id-cientificas-tecnicas",
      },
      {
        id: "as.relocation",
        category: "other",
        title: { es: "Para contribuyentes que trasladen su domicilio fiscal al Principado de Asturias por motivos laborales", en: "Moving your tax residence to Asturias for work" },
        who: {
          es: "El año del traslado y los tres siguientes, si no residías en Asturias en los cuatro años anteriores, te quedas tres años más y tienes contrato o alta en la Seguridad Social. Hasta 2.000 € en trabajos cualificados de investigación o técnicos.",
          en: "The year of the move and the three after it, if you did not live in Asturias in the previous four years, stay three more and have a contract or Social Security registration. Up to 2,000 € in qualified research or technical work.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "los gastos del traslado", "en": "the costs of the move"}, "maxMinor": 100000},
        page: "contbuytes-trasladen-domlio-fiscal-motivos-laborales",
      },
      {
        id: "as.home-certain-groups",
        category: "housing",
        title: { es: "Por adquisición o rehabilitación de vivienda habitual para determinados colectivos", en: "Buying or renovating a home for certain groups" },
        who: {
          es: "Tener 35 años o menos y una vivienda de hasta 250.000 €; o residir en un concejo en riesgo de despoblamiento o en crisis demográfica, donde sube al 10 % para jóvenes y familias numerosas o monoparentales.",
          en: "Being 35 or under with a home worth up to 250,000 €; or living in a municipality at risk of depopulation or in demographic crisis, where it rises to 10% for young people and large or single-parent families.",
        },
        amount: {"kind": "percent", "percent": 5, "of": {"es": "lo pagado en el año", "en": "what you paid in the year"}, "basisMaxMinor": 1000000},
        baseLimitMinor: 3500000,
        page: "adqu-rehabilit-vivienda-habitual-determinados-colectivos",
      },
      {
        id: "as.electric-vehicle",
        category: "other",
        title: { es: "Por adquisición de vehículos eléctricos", en: "Buying an electric vehicle" },
        who: {
          es: "Vehículo eléctrico nuevo o de kilómetro cero, uno por contribuyente, que no usas en tu actividad y con el contrato a tu nombre.",
          en: "A new or pre-registered electric vehicle, one per taxpayer, not used in your activity and with the contract in your name.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "el precio del vehículo", "en": "the price of the vehicle"}, "basisMaxMinor": 5000000},
        page: "adquisicion-vehiculos-electricos",
      },
      {
        id: "as.children-up-to-25",
        category: "family",
        title: { es: "Por el cuidado de descendientes o adoptados de hasta 25 años de edad", en: "Care of children up to 25" },
        who: {
          es: "Por cada descendiente de hasta 25 años que convive contigo y da derecho al mínimo por descendientes. Entre quienes tienen derecho se reparte a partes iguales. No se suma a la de centros de cero a tres años.",
          en: "For each child up to 25 who lives with you and gives the right to the allowance for descendants. Split equally between those with the right. It cannot be added to the credit for centres for ages zero to three.",
        },
        amount: {"kind": "fixed", "amountMinor": 60000},
        baseLimitMinor: 3500000,
        page: "cuidado-descendientes-adoptados-hasta-25-edad",
      },
      {
        id: "as.leaving-home",
        category: "other",
        title: { es: "Por emancipación de jóvenes de hasta 35 años de edad", en: "Young people up to 35 leaving home" },
        who: {
          es: "Tener menos de 36 años el año en que te trasladas a tu vivienda habitual. Se pierde si vuelves al hogar familiar antes de tres años.",
          en: "Being under 36 in the year you move into your own home. It is lost if you return to the family home within three years.",
        },
        amount: {"kind": "full", "of": {"es": "los gastos de emancipación", "en": "the costs of moving out"}, "maxMinor": 100000},
        maxAge: 35,
        ageIsOnlyRoute: true,
        baseLimitMinor: 3500000,
        page: "emancipacion-jovenes-hasta-35-anos-edad",
      },
      {
        id: "as.als-aid",
        category: "other",
        title: { es: "Por la obtención de ayudas o subvenciones otorgadas por el Principado de Asturias a enfermos de Esclerosis Lateral Amiotrófica", en: "Aid from the Principado de Asturias to people with ALS" },
        who: {
          es: "Haber incluido esa ayuda en tu base imponible general.",
          en: "Having included that aid in your general taxable base.",
        },
        amount: {"kind": "formula", "text": {"es": "El tipo medio de gravamen aplicado al importe de la ayuda", "en": "The average tax rate applied to the amount of the aid"}},
        page: "obtencion-ayudas-subvenciones-otorgadas-enfermos",
      },
      {
        id: "as.landlord-costs",
        category: "housing",
        title: { es: "Por gastos derivados del arrendamiento de viviendas", en: "Costs of letting homes" },
        who: {
          es: "Para quien alquila una vivienda habitual a precio sostenible: reparación y conservación, formalización de contratos, seguros de daños e impagos y certificados de eficiencia energética.",
          en: "For landlords of a main home at a sustainable price: repairs and upkeep, drawing up contracts, damage and non-payment insurance and energy certificates.",
        },
        amount: {"kind": "full", "of": {"es": "esos gastos del año", "en": "those costs of the year"}, "maxMinor": 50000},
        page: "gastos-derivados-arrendamiento-viviendas",
      },
      {
        id: "as.young-living-costs",
        category: "other",
        title: { es: "Por los gastos vitales en que incurran los contribuyentes de hasta 35 años", en: "Living costs of taxpayers up to 35" },
        who: {
          es: "Tener 35 años o menos. Vivienda y suministros, educación, transporte, tecnología, deporte y cultura, con factura. Hasta 2.000 € hasta los 25 años, 1.500 € de 26 a 30 y 1.000 € de 31 a 35.",
          en: "Being 35 or under. Housing and utilities, education, transport, technology, sport and culture, with an invoice. Up to 2,000 € to age 25, 1,500 € from 26 to 30 and 1,000 € from 31 to 35.",
        },
        amount: {"kind": "full", "of": {"es": "esos gastos", "en": "those costs"}, "maxMinor": 200000},
        maxAge: 35,
        ageIsOnlyRoute: true,
        baseLimitMinor: 2800000,
        page: "gastos-vitales-que-incurran-contribuyentes-anos",
      },
      {
        id: "as.orphans-work-accident",
        category: "family",
        title: { es: "Por descendientes en caso de fallecimiento de progenitor como consecuencia de accidentes laborales", en: "Children whose other parent died in an accident at work" },
        who: {
          es: "Por cada descendiente, cada año, mientras dé derecho al mínimo por descendientes, si el otro progenitor falleció en un accidente laboral.",
          en: "For each child, each year, while they give the right to the allowance for descendants, if the other parent died in an accident at work.",
        },
        amount: {"kind": "fixed", "amountMinor": 100000},
        page: "descendientes-caso-fallecimiento-progenitor-consecuencia-laborales",
      },
      {
        id: "as.new-companies",
        category: "investment",
        title: { es: "Por inversión en la adquisición de acciones y participaciones sociales de nuevas entidades o de reciente creación", en: "Investment in shares of new or recently created companies" },
        who: {
          es: "Microempresa o pyme con actividad económica y domicilio fiscal en Asturias. Tu participación no pasa del 40 % y se mantiene tres años.",
          en: "A micro, small or medium company with an economic activity and its tax domicile in Asturias. Your stake stays at 40% or under and is kept three years.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "lo invertido en el año", "en": "the amount invested in the year"}, "maxMinor": 600000},
        page: "inversion-adquisicion-acciones-participaciones-sociales-creacion",
      },
      {
        id: "as.coeliac",
        category: "family",
        title: { es: "Por gastos derivados de la enfermedad celíaca diagnosticada", en: "Costs of diagnosed coeliac disease" },
        who: {
          es: "Por cada persona de la familia con el diagnóstico, con informe médico oficial y gastos efectivamente pagados.",
          en: "For each person in the family with the diagnosis, with an official medical report and costs actually paid.",
        },
        amount: {"kind": "fixed", "amountMinor": 10000},
        baseLimitMinor: 3500000,
        page: "gastos-derivados-enfermedad-celiaca-diagnosticada",
      },
    ],
  },
  sources: [
    {
      title: "Manual práctico de Renta 2025. Parte 2. Deducciones autonómicas: Comunidad Autónoma del Principado de Asturias",
      publisher: "Agencia Tributaria",
      url: `${folderUrl}.html`,
      consultedOn,
    },
  ],
  assumptions: regionalCreditsAssumptions,
  status: "reviewed",
  pendingLegalBasis: regionalCreditsPending,
};
