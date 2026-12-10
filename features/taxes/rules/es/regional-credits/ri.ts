import type { RegionalCreditsValue } from "@/features/taxes/regional-credits";
import type { TaxRule } from "@/features/taxes/rules/types";
import { regionalCreditsAssumptions, regionalCreditsPending, regionalCreditsSubject } from "@/features/taxes/rules/es/regional-credits/shared";

const consultedOn = "2026-12-10";
const folderUrl =
  "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-rioja";

/**
 * La Rioja: the twenty-four credits of the 2025 manual, in its order.
 * Its income limits are on the general taxable base (18,030 EUR on a single return) and on the savings base
 * (1,800 EUR). NEVIO holds neither as such, so they are said in words and rule nobody out; the rent credit is
 * only worked out up to 18,030 EUR of general plus savings base, and is to be checked above.
 */
export const regionalCreditsRi2026: TaxRule<RegionalCreditsValue> = {
  id: "es.irpf.regional-credits.ri.2026",
  jurisdiction: "ES",
  subject: regionalCreditsSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    community: "RI",
    manualYear: 2025,
    folderUrl,
    credits: [
      {
        id: "ri.birth",
        category: "family",
        title: { es: "Por nacimiento y adopción de hijos", en: "Birth and adoption of children" },
        who: {
          es: "600 € por el primer hijo, 750 € por el segundo y 900 € por el tercero y siguientes, si convive contigo; 60 € más por hijo en nacimientos o adopciones múltiples. Si convive con los dos progenitores y declaráis por separado, la mitad para cada uno.",
          en: "600 € for the first child, 750 € for the second and 900 € for the third and later, if the child lives with you; 60 € more per child for multiple births or adoptions. If the child lives with both parents and you file separately, half each.",
        },
        amount: {"kind": "fixed", "amountMinor": 60000, "per": "newborn"},
        shared: true,
        page: "nacimiento-adopcion-hijos",
      },
      {
        id: "ri.small-municipality-home",
        category: "housing",
        title: { es: "Por la adquisición, construcción o rehabilitación de vivienda habitual en pequeños municipios de La Rioja", en: "Buying, building or rehabilitating your home in a small municipality of La Rioja" },
        who: {
          es: "Vivienda habitual en un pequeño municipio de La Rioja, con una inversión hecha desde 2017. Sobre 9.040 € al año. No se suma a la de intereses de préstamos hipotecarios.",
          en: "A main home in a small municipality of La Rioja, with the investment made since 2017. On 9,040 € a year. It cannot be added to the mortgage-interest credit.",
        },
        amount: {"kind": "percent", "percent": 5, "of": {"es": "lo pagado en el año", "en": "the amount paid in the year"}, "maxMinor": 45200},
        page: "adquisicion-construccion-rehabilitacion-vivienda-habitual",
      },
      {
        id: "ri.childcare-small-municipality",
        category: "family",
        title: { es: "Por gastos en escuelas infantiles, centros de educación infantil o personal contratado para el cuidado de hijos de 0 a 3 años para contribuyentes que fijen su residencia habitual en pequeños municipios de La Rioja", en: "Nursery or carer costs for children aged 0 to 3, for those who settle in a small municipality of La Rioja" },
        who: {
          es: "Vivir en un pequeño municipio de La Rioja y pagar la guardería o a una persona cuidadora de un hijo menor de 3 años que convive contigo. Hasta 600 € por hijo. Tu base liquidable general no pasa de 18.030 € (30.050 € en conjunta) ni la del ahorro de 1.800 €.",
          en: "Living in a small municipality of La Rioja and paying the nursery or a carer for a child under 3 who lives with you. Up to 600 € per child. Your general taxable base is no more than 18,030 € (30,050 € on a joint return) and your savings base no more than 1,800 €.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "esos gastos", "en": "those costs"}, "maxMinor": 60000},
        page: "gastos-escuelas-infantiles-centros-infantiles-contratado",
      },
      {
        id: "ri.foster-care",
        category: "family",
        title: { es: "Por cada menor en régimen de acogimiento familiar de urgencia, temporal o permanente o guarda con fines de adopción", en: "Each child in urgent, temporary or permanent foster care, or in care with a view to adoption" },
        who: {
          es: "300 € por cada menor que convive contigo 183 días o más; 150 € si convive más de 90 días y menos de 183. No si lo adoptas. En declaración individual, la mitad.",
          en: "300 € for each child who lives with you 183 days or more; 150 € for more than 90 and fewer than 183 days. Not if you adopt the child. On a single return, half.",
        },
        amount: {"kind": "fixed", "amountMinor": 30000},
        page: "menor-regimen-acogimiento-familiar-urgencia",
      },
      {
        id: "ri.child-small-municipality",
        category: "family",
        title: { es: "Por cada hijo de 0 a 3 años de contribuyentes que tengan su residencia o trasladen la misma a pequeños municipios de La Rioja en el periodo impositivo y la mantengan durante un plazo de al menos 3 años consecutivos", en: "Each child aged 0 to 3 of those who live in or move to a small municipality of La Rioja and stay at least three years" },
        who: {
          es: "100 € al mes por cada hijo de 0 a 3 años con derecho al mínimo por descendientes, si vives en un pequeño municipio de La Rioja y te quedas al menos tres años seguidos.",
          en: "100 € a month for each child aged 0 to 3 with the right to the allowance for descendants, if you live in a small municipality of La Rioja and stay at least three years running.",
        },
        amount: {"kind": "formula", "text": {"es": "100 € por cada mes y por cada hijo de 0 a 3 años", "en": "100 € for each month and each child aged 0 to 3"}},
        page: "hijo-0-3-anos-residentes-municipios",
      },
      {
        id: "ri.nursery",
        category: "family",
        title: { es: "Por cada hijo de 0 a 3 años en escuelas infantiles o centros de educación infantil de cualquier municipio de La Rioja", en: "Each child aged 0 to 3 at a nursery or infant school in any municipality of La Rioja" },
        who: {
          es: "Gastos de escolarización no subvencionados de un hijo de 0 a 3 años que convive contigo, matriculado en un centro de La Rioja. Hasta 600 € al año por hijo. Tu base liquidable general no pasa de 18.030 € (30.050 € en conjunta) ni la del ahorro de 1.800 €.",
          en: "Unsubsidised schooling costs of a child aged 0 to 3 who lives with you, enrolled at a centre in La Rioja. Up to 600 € a year per child. Your general taxable base is no more than 18,030 € (30,050 € on a joint return) and your savings base no more than 1,800 €.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "esos gastos", "en": "those costs"}, "maxMinor": 60000},
        page: "hijo-0-3-anos-escuelas-inf",
      },
      {
        id: "ri.electric-vehicles",
        category: "other",
        title: { es: "Por adquisición de vehículos eléctricos nuevos", en: "Buying a new electric vehicle" },
        who: {
          es: "Vehículo eléctrico nuevo de hasta 50.000 €, de uso no profesional: furgoneta ligera, ciclomotor o bicicleta eléctrica. Uno por persona y año. Hasta 225 € por una bicicleta de pedaleo asistido.",
          en: "A new electric vehicle of up to 50,000 €, not for business use: light van, moped or electric bicycle. One per person and year. Up to 225 € for a pedal-assisted bicycle.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "el precio del vehículo", "en": "the price of the vehicle"}, "maxMinor": 30000},
        page: "adquisicion-vehiculos-electricos-nuevos",
      },
      {
        id: "ri.rural-farmers",
        category: "other",
        title: { es: "Para fomentar la fijación de población ocupada en el medio rural", en: "Keeping working people in rural areas" },
        who: {
          es: "Vivir en un municipio de La Rioja y haberte dado de alta como trabajador por cuenta propia agrario desde el 1 de enero de 2025, sin ser autónomo colaborador ni socio de una sociedad de capital y sin haber cesado como autónomo agrario en los dos años anteriores.",
          en: "Living in a municipality of La Rioja and having registered as a self-employed farmer since 1 January 2025, without being a collaborating family member or a partner in a company, and without having stopped as a self-employed farmer in the two previous years.",
        },
        amount: {"kind": "fixed", "amountMinor": 100000},
        page: "fomentar-fijacion-poblacion-ocupada-medio-rural",
      },
      {
        id: "ri.internet-young",
        category: "other",
        title: { es: "Por acceso a Internet para los jóvenes emancipados", en: "Internet access for young people living on their own" },
        who: {
          es: "Tener menos de 36 años y un contrato de Internet para tu vivienda habitual, firmado al menos seis meses antes y no vinculado a una actividad económica. 40 % en familias monoparentales o en pequeños municipios de La Rioja. Tu base liquidable general no pasa de 18.030 € (30.050 € en conjunta) ni la del ahorro de 1.800 €.",
          en: "Being under 36 with an internet contract for your home, signed at least six months before and not tied to a business. 40% for single-parent families or in small municipalities of La Rioja. Your general taxable base is no more than 18,030 € (30,050 € on a joint return) and your savings base no more than 1,800 €.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "lo pagado por el acceso a Internet", "en": "the cost of internet access"}},
        maxAge: 35,
        ageIsOnlyRoute: true,
        page: "acceso-internet-jovenes-emancipados",
      },
      {
        id: "ri.energy-young",
        category: "other",
        title: { es: "Por suministro de luz y gas de uso doméstico para los jóvenes emancipados", en: "Household electricity and gas for young people living on their own" },
        who: {
          es: "Tener menos de 36 años y un contrato de luz o gas para tu vivienda habitual, firmado al menos seis meses antes y no vinculado a una actividad económica. 20 % en pequeños municipios de La Rioja y 25 % en familias monoparentales. Tu base liquidable general no pasa de 18.030 € (30.050 € en conjunta) ni la del ahorro de 1.800 €.",
          en: "Being under 36 with an electricity or gas contract for your home, signed at least six months before and not tied to a business. 20% in small municipalities of La Rioja and 25% for single-parent families. Your general taxable base is no more than 18,030 € (30,050 € on a joint return) and your savings base no more than 1,800 €.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo pagado por la luz y el gas", "en": "the cost of electricity and gas"}},
        maxAge: 35,
        ageIsOnlyRoute: true,
        page: "suministro-luz-gas-uso-domestico-emancipados",
      },
      {
        id: "ri.home-young",
        category: "housing",
        title: { es: "Por inversión en vivienda habitual de jóvenes menores de 36 años", en: "Investment in a home by people under 36" },
        who: {
          es: "Tener menos de 36 años y comprar o rehabilitar tu vivienda habitual en La Rioja desde el 1 de enero de 2013. Sobre 9.000 € al año. Tu base liquidable general no pasa de 18.030 € (30.050 € en conjunta) ni la del ahorro de 1.800 €.",
          en: "Being under 36 and buying or rehabilitating your main home in La Rioja since 1 January 2013. On 9,000 € a year. Your general taxable base is no more than 18,030 € (30,050 € on a joint return) and your savings base no more than 1,800 €.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo pagado en el año", "en": "the amount paid in the year"}, "basisMaxMinor": 900000},
        maxAge: 35,
        ageIsOnlyRoute: true,
        page: "inversion-vivienda-habitual-jovenes-menores-anos",
      },
      {
        id: "ri.rent",
        category: "housing",
        title: { es: "Por arrendamiento de vivienda habitual para contribuyentes menores de 36 años", en: "Rent of your home for taxpayers under 36" },
        who: {
          es: "Tener menos de 36 años y un contrato de alquiler presentado al impuesto de transmisiones, sin deducir ese año por inversión en vivienda. 20 % y hasta 400 € en un pequeño municipio de La Rioja. Entre dos inquilinos con derecho se reparte a partes iguales. Tu base liquidable general no pasa de 18.030 € (30.050 € en conjunta) ni la del ahorro de 1.800 €.",
          en: "Being under 36 with a rental contract filed for transfer tax, and no home-investment credit that year. 20% and up to 400 € in a small municipality of La Rioja. Two tenants with the right split it equally. Your general taxable base is no more than 18,030 € (30,050 € on a joint return) and your savings base no more than 1,800 €.",
        },
        amount: {"kind": "percent", "percent": 10, "of": {"es": "el alquiler no subvencionado", "en": "the unsubsidised rent"}, "fact": "home-rent", "maxMinor": 30000},
        maxAge: 35,
        ageIsOnlyRoute: true,
        taperFromMinor: 1803000,
        page: "arrendamiento-vivienda-habitual-menores-36-anos",
      },
      {
        id: "ri.bicycles",
        category: "other",
        title: { es: "Por adquisición de bicicletas de pedaleo no asistido", en: "Buying bicycles without pedal assistance" },
        who: {
          es: "Hasta 50 € por bicicleta y dos bicicletas por unidad familiar, con factura a nombre del titular.",
          en: "Up to 50 € per bicycle and two bicycles per family unit, with an invoice in the owner's name.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "el precio de la bicicleta", "en": "the price of the bicycle"}, "maxMinor": 5000},
        page: "adquisicion-bicicletas-pedaleo-no-asistido",
      },
      {
        id: "ri.old-home-works",
        category: "housing",
        title: { es: "Por las cantidades invertidas en obras de rehabilitación de la vivienda habitual", en: "Rehabilitation works on your home" },
        who: {
          es: "Obras en tu vivienda habitual en La Rioja pagadas antes de 2013 y terminadas antes de 2017. 5 % si tienes menos de 36 años y 7 % si además cumples los límites de renta. Sobre 9.040 € al año. Régimen transitorio: solo para inversiones anteriores a 2013.",
          en: "Works on your main home in La Rioja paid before 2013 and finished before 2017. 5% if you are under 36 and 7% if you also meet the income limits. On 9,040 € a year. Transitional rule: only for investments made before 2013.",
        },
        amount: {"kind": "percent", "percent": 2, "of": {"es": "lo pagado en el año", "en": "the amount paid in the year"}, "basisMaxMinor": 904000},
        page: "cantidades-invertidas-obras-rehabilitacion",
      },
      {
        id: "ri.old-home-young",
        category: "housing",
        title: { es: "Por cantidades invertidas en adquisición o construcción de vivienda habitual para jóvenes", en: "Buying or building a home, for the young" },
        who: {
          es: "Tener menos de 36 años y una vivienda habitual en La Rioja comprada antes del 1 de enero de 2013. 5 % si cumples los límites de renta. Sobre 9.040 € al año, menos la base de la deducción estatal. Régimen transitorio: solo para inversiones anteriores a 2013.",
          en: "Being under 36 with a main home in La Rioja bought before 1 January 2013. 5% if you meet the income limits. On 9,040 € a year, less the base of the state credit. Transitional rule: only for investments made before 2013.",
        },
        amount: {"kind": "percent", "percent": 3, "of": {"es": "lo pagado en el año", "en": "the amount paid in the year"}, "basisMaxMinor": 904000},
        maxAge: 35,
        ageIsOnlyRoute: true,
        page: "cantidades-invertidas-adquisicion-construccion___",
      },
      {
        id: "ri.old-second-home",
        category: "housing",
        title: { es: "Por adquisición o rehabilitación de segunda vivienda en el medio rural", en: "Buying or rehabilitating a second home in a rural area" },
        who: {
          es: "Una sola segunda vivienda rural, en un municipio distinto al de tu vivienda habitual, comprada antes del 1 de enero de 2013. Régimen transitorio: solo para inversiones anteriores a 2013.",
          en: "A single rural second home, in a municipality other than that of your main home, bought before 1 January 2013. Transitional rule: only for investments made before 2013.",
        },
        amount: {"kind": "percent", "percent": 8, "of": {"es": "lo pagado en el año", "en": "the amount paid in the year"}, "maxMinor": 45076},
        page: "adquisicion-rehabilitacion-segunda-vivienda-medio-rural",
      },
      {
        id: "ri.old-disability-works",
        category: "housing",
        title: { es: "Por obras de adecuación de vivienda habitual en La Rioja para personas con discapacidad", en: "Adapting a home in La Rioja for people with a disability" },
        who: {
          es: "Obras de accesibilidad con informe técnico, para una persona con discapacidad reconocida, pagadas antes de 2013 y terminadas antes de 2017. Sobre 9.040 € al año, junto con la rehabilitación. Régimen transitorio: solo para inversiones anteriores a 2013.",
          en: "Accessibility works with a technical report, for a person with a recognised disability, paid before 2013 and finished before 2017. On 9,040 € a year, together with rehabilitation. Transitional rule: only for investments made before 2013.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo pagado por las obras", "en": "the cost of the works"}, "basisMaxMinor": 904000},
        page: "obras-adecuacion-vivienda-habitual-discapacidad",
      },
      {
        id: "ri.patronage",
        category: "donations",
        title: { es: "Por donaciones irrevocables, puras y simples en materia de mecenazgo", en: "Irrevocable, outright gifts for patronage" },
        who: {
          es: "Donaciones para el fomento del mecenazgo, bienes de interés cultural, empresas culturales y bienes de autores o de sus herederos. El porcentaje y los requisitos cambian con cada modalidad.",
          en: "Gifts to promote patronage, for assets of cultural interest, cultural companies and works given by authors or their heirs. The percentage and the conditions change with each kind.",
        },
        amount: {"kind": "formula", "text": {"es": "Un porcentaje de lo donado, distinto en cada modalidad", "en": "A percentage of the gift, different for each kind"}},
        page: "donaciones-irrevocables-puras-simples-materia-mecenazgo",
      },
      {
        id: "ri.heritage",
        category: "donations",
        title: { es: "Por cantidades destinadas a investigación, conservación, restauración, rehabilitación o consolidación de bienes que formen parte del patrimonio histórico de La Rioja", en: "Research, conservation, restoration, rehabilitation or consolidation of the historic heritage of La Rioja" },
        who: {
          es: "Bienes del patrimonio histórico inscritos en el Registro General. No cuentan las inversiones de una actividad empresarial.",
          en: "Heritage assets entered in the general register. Investments made by a business do not count.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo destinado a esos bienes", "en": "the amount spent on those assets"}, "maxMinor": 50000},
        page: "cantidades-invest-conserv-restaur-rehab-historico",
      },
      {
        id: "ri.sport",
        category: "other",
        title: { es: "Para fomentar el ejercicio físico y la práctica deportiva", en: "Physical exercise and sport" },
        who: {
          es: "Gimnasios, instalaciones deportivas, entidades del Registro del Deporte de La Rioja, clases deportivas y licencias federativas riojanas, tuyos, de tu cónyuge y de quienes dan derecho al mínimo. 100 % con más de 65 años o una discapacidad del 33 % o más.",
          en: "Gyms, sports facilities, bodies on La Rioja's sports register, sports classes and La Rioja federation licences, for you, your spouse and those who give the right to the allowance. 100% over 65 or with a disability of 33% or more.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "esos gastos", "en": "those costs"}, "maxMinor": 30000},
        page: "fomentar-ejercicio-fisico-practica-deportiva",
      },
      {
        id: "ri.als",
        category: "family",
        title: { es: "Destinada a los enfermos de ELA", en: "People with ALS" },
        who: {
          es: "Servicios de profesionales sanitarios, tratamientos prescritos y gastos para aliviar los síntomas de la ELA, tuyos, de tu cónyuge o de personas a tu cargo, con factura completa. Entre varios se reparte a partes iguales.",
          en: "Health-professional services, prescribed treatments and costs to relieve the symptoms of ALS, for you, your spouse or your dependants, with a full invoice. Several people split it equally.",
        },
        amount: {"kind": "percent", "percent": 50, "of": {"es": "esos gastos", "en": "those costs"}, "maxMinor": 200000},
        page: "destinada-enfermos-ela",
      },
      {
        id: "ri.farm-organisations",
        category: "other",
        title: { es: "De cuotas satisfechas a organizaciones profesionales agrarias", en: "Fees paid to professional farming organisations" },
        who: {
          es: "Cuotas pagadas a una organización profesional agraria constituida según la Ley 19/1977, con su certificado anual.",
          en: "Fees paid to a professional farming organisation set up under Law 19/1977, with its yearly certificate.",
        },
        amount: {"kind": "full", "of": {"es": "las cuotas pagadas", "en": "the fees paid"}, "maxMinor": 10000},
        page: "cuotas-satisfechas-organizaciones-profesionales-agrarias",
      },
      {
        id: "ri.coeliac",
        category: "family",
        title: { es: "Por enfermedad celíaca diagnosticada", en: "Diagnosed coeliac disease" },
        who: {
          es: "250 € por cada persona de tu núcleo familiar, cónyuge incluido, con celiaquía confirmada por certificado médico. Entre varios contribuyentes con derecho se reparte a partes iguales.",
          en: "250 € for each person in your family, spouse included, with coeliac disease confirmed by a medical certificate. Several taxpayers with the right split it equally.",
        },
        amount: {"kind": "fixed", "amountMinor": 25000},
        page: "enfermedad-celiaca-diagnosticada",
      },
      {
        id: "ri.mortgage-interest",
        category: "housing",
        title: { es: "Para paliar la subida de los intereses de los préstamos hipotecarios destinados a la adquisición de vivienda habitual", en: "Easing the rise in mortgage interest on a main home" },
        who: {
          es: "Vivienda habitual en La Rioja comprada después del 1 de enero de 2013. Cuentan hasta 5.000 € de intereses al año por vivienda. La norma la prevé para 2023, 2024 y 2025: comprueba si sigue en la Renta de este año.",
          en: "A main home in La Rioja bought after 1 January 2013. Up to 5,000 € of interest a year per home counts. The law provides it for 2023, 2024 and 2025: check whether it is still there in this year's return.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "los intereses pagados", "en": "the interest paid"}, "basisMaxMinor": 500000},
        page: "paliar-subida-intereses-prestamos-destinados-habitual",
      },
    ],
  },
  sources: [
    {
      title: "Manual práctico de Renta 2025. Parte 2. Deducciones autonómicas: Comunidad Autónoma de La Rioja",
      publisher: "Agencia Tributaria",
      url: `${folderUrl}.html`,
      consultedOn,
    },
  ],
  assumptions: regionalCreditsAssumptions,
  status: "reviewed",
  pendingLegalBasis: regionalCreditsPending,
};
