import type { RegionalCreditsValue } from "@/features/taxes/regional-credits";
import type { TaxRule } from "@/features/taxes/rules/types";
import { regionalCreditsAssumptions, regionalCreditsPending, regionalCreditsSubject } from "@/features/taxes/rules/es/regional-credits/shared";

const consultedOn = "2026-12-10";
const folderUrl =
  "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon";

/**
 * Aragón: the nineteen credits of the 2025 manual, in its order. Aragón has no general rent credit.
 * Several limits read the base less the personal allowance and the one for descendants: a credit is ruled out
 * only when the base less the whole allowance passes the limit, so never on a reading more favourable than the page's.
 */
export const regionalCreditsAr2026: TaxRule<RegionalCreditsValue> = {
  id: "es.irpf.regional-credits.ar.2026",
  jurisdiction: "ES",
  subject: regionalCreditsSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    community: "AR",
    manualYear: 2025,
    folderUrl,
    credits: [
      {
        id: "ar.third-child",
        category: "family",
        title: { es: "Por nacimiento o adopción del tercer hijo o sucesivos", en: "Birth or adoption of a third or later child" },
        who: {
          es: "El año del nacimiento o la adopción de tu tercer hijo o siguientes, si convive contigo a 31 de diciembre. 600 € con renta baja, y 600 € o 720 € en asentamientos rurales en riesgo de despoblación.",
          en: "The year your third or later child is born or adopted, if the child lives with you on 31 December. 600 € with low income, and 600 € or 720 € in rural settlements at risk of depopulation.",
        },
        amount: {"kind": "fixed", "amountMinor": 50000},
        netBaseLimitMinor: 2100000,
        page: "nacimiento-adopcion-tercer-hijo-sucesivos",
      },
      {
        id: "ar.birth-disability",
        category: "family",
        title: { es: "Por nacimiento o adopción de un hijo con un grado de discapacidad igual o superior al 33 por 100", en: "Birth or adoption of a child with a disability of 33% or more" },
        who: {
          es: "El año del nacimiento o la adopción. 240 € en asentamientos rurales en riesgo de despoblación. No se suma a la del primer o segundo hijo en municipios pequeños.",
          en: "The year of the birth or adoption. 240 € in rural settlements at risk of depopulation. It cannot be added to the credit for a first or second child in small municipalities.",
        },
        amount: {"kind": "fixed", "amountMinor": 20000},
        page: "nacimiento-adopcion-atencion-grado-discapacidad-alguno",
      },
      {
        id: "ar.international-adoption",
        category: "family",
        title: { es: "Por adopción internacional de niños", en: "International adoption of children" },
        who: {
          es: "Por cada hijo adoptado en el año mediante adopción internacional. 720 € en asentamientos rurales en riesgo de despoblación. Si convive con los dos adoptantes, se reparte a partes iguales.",
          en: "For each child adopted in the year through international adoption. 720 € in rural settlements at risk of depopulation. If the child lives with both adoptive parents, it is split equally.",
        },
        amount: {"kind": "fixed", "amountMinor": 60000},
        page: "adopcion-internacional-ninos",
      },
      {
        id: "ar.dependants-care",
        category: "family",
        title: { es: "Por el cuidado de personas dependientes", en: "Care of dependent people" },
        who: {
          es: "Convivir al menos medio año con un ascendiente mayor de 75 años, o con un ascendiente o descendiente con una discapacidad del 65 % o más, que no tiene rentas de más de 8.000 €. 300 € en asentamientos rurales en riesgo de despoblación.",
          en: "Living at least half the year with a parent over 75, or with a parent or child with a disability of 65% or more, who has no income above 8,000 €. 300 € in rural settlements at risk of depopulation.",
        },
        amount: {"kind": "fixed", "amountMinor": 15000},
        netBaseLimitMinor: 2100000,
        page: "cuidado-personas-dependientes",
      },
      {
        id: "ar.donations",
        category: "donations",
        title: { es: "Por donaciones con finalidad ecológica y en investigación y desarrollo científico y técnico", en: "Gifts for the environment and for scientific and technical research" },
        who: {
          es: "Donaciones de dinero a la Comunidad Autónoma de Aragón, a sus organismos públicos o a entidades sin ánimo de lucro inscritas, con fines ambientales o de investigación.",
          en: "Money gifts to the regional government of Aragón, its public bodies or registered non-profit bodies, for environmental or research purposes.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "lo donado", "en": "the gifts"}, "quotaLimitPercent": 10},
        page: "donaciones-finalidad-ecologica-investi-desarrollo-tecnico",
      },
      {
        id: "ar.home-terrorism-victims",
        category: "housing",
        title: { es: "Por adquisición de vivienda habitual por víctimas del terrorismo", en: "Buying a home as a victim of terrorism" },
        who: {
          es: "Víctimas del terrorismo, o su cónyuge, pareja o hijos, que compran una vivienda nueva protegida en Aragón como primera residencia habitual.",
          en: "Victims of terrorism, or their spouse, partner or children, who buy a new protected home in Aragón as their first main residence.",
        },
        amount: {"kind": "percent", "percent": 3, "of": {"es": "lo pagado en el año", "en": "what you paid in the year"}},
        page: "adquisicion-vivienda-habitual-victimas-terrorismo",
      },
      {
        id: "ar.growth-market",
        category: "investment",
        title: { es: "Por inversión en acciones de entidades que cotizan en el segmento de empresas en expansión del Mercado Alternativo Bursátil", en: "Investment in companies listed on the growth segment of the alternative stock market" },
        who: {
          es: "Sociedad con domicilio social y fiscal en Aragón. Tu participación no pasa del 10 % y mantienes las acciones dos años.",
          en: "A company with its registered office and tax domicile in Aragón. Your stake stays at 10% or under and you keep the shares two years.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "lo invertido", "en": "the amount invested"}, "maxMinor": 1000000},
        page: "inversion-acciones-entidades-cotizan-mercado-bursatil",
      },
      {
        id: "ar.new-companies",
        category: "investment",
        title: { es: "Por inversión en la adquisición de acciones o participaciones sociales en entidades nuevas o de reciente creación", en: "Investment in shares of new or recently created companies" },
        who: {
          es: "Sociedad con domicilio social y fiscal en Aragón, sin que tengas en ella funciones ejecutivas ni relación laboral.",
          en: "A company with its registered office and tax domicile in Aragón, in which you hold no executive role or job.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "lo invertido", "en": "the amount invested"}, "maxMinor": 400000},
        page: "inversion-acciones-participaciones-entidades-nuevas-creacion",
      },
      {
        id: "ar.rural-home",
        category: "housing",
        title: { es: "Por adquisición o rehabilitación de vivienda habitual en núcleos rurales o análogos", en: "Buying or renovating a home in a rural settlement" },
        who: {
          es: "Tener menos de 36 años y comprar o rehabilitar tu vivienda habitual en un municipio de menos de 3.000 habitantes. 7,5 %, sin el requisito de edad, en asentamientos rurales en mayor riesgo de despoblación.",
          en: "Being under 36 and buying or renovating your home in a municipality of fewer than 3,000 people. 7.5%, without the age condition, in rural settlements at greatest risk of depopulation.",
        },
        amount: {"kind": "percent", "percent": 5, "of": {"es": "lo pagado en el año", "en": "what you paid in the year"}},
        netBaseLimitMinor: 2100000,
        page: "adquisicion-rehabilitacion-vivienda-habitual-nucleos-analogos",
      },
      {
        id: "ar.school-books",
        category: "education",
        title: { es: "Por adquisición de libros de texto y material escolar", en: "Textbooks and school supplies" },
        who: {
          es: "Libros y material de Primaria y ESO de cada descendiente, menos las becas. En individual, hasta 50 € por hijo con una base de hasta 6.500 €, 37,50 € hasta 10.000 € y 25 € hasta 12.500 €. 75 € en familia numerosa.",
          en: "Books and supplies for each child in primary and compulsory secondary education, less grants. On a single return, up to 50 € per child with a base of up to 6,500 €, 37.50 € up to 10,000 € and 25 € up to 12,500 €. 75 € for a large family.",
        },
        amount: {"kind": "full", "of": {"es": "lo pagado por libros y material", "en": "the cost of books and supplies"}, "maxMinor": 7500},
        page: "adquisicion-libros-texto-material-escolar",
      },
      {
        id: "ar.rent-after-foreclosure",
        category: "housing",
        title: { es: "Por arrendamiento de vivienda habitual vinculado a determinadas operaciones de dación en pago", en: "Rent of your home after handing it over to settle the mortgage" },
        who: {
          es: "Alquilar con opción de compra tu vivienda habitual tras una dación en pago de toda la deuda hipotecaria, con la fianza depositada.",
          en: "Renting your home with an option to buy after handing it over in full settlement of the mortgage debt, with the deposit lodged.",
        },
        amount: {"kind": "percent", "percent": 10, "of": {"es": "lo pagado por el alquiler", "en": "the rent paid"}, "basisMaxMinor": 480000},
        baseLimitMinor: 1500000,
        page: "arrendamiento-vivienda-habitual-vinculado-operaciones-pago",
      },
      {
        id: "ar.social-housing-landlord",
        category: "housing",
        title: { es: "Por arrendamiento de vivienda social (deducción del arrendador)", en: "Letting a home as social housing (landlord's credit)" },
        who: {
          es: "Haber puesto una o varias viviendas a disposición del Gobierno de Aragón o de sus entidades para alquiler social.",
          en: "Having made one or more homes available to the Government of Aragón or its bodies for social renting.",
        },
        amount: {"kind": "formula", "text": {"es": "30 % de la parte de tu cuota íntegra autonómica que corresponde al rendimiento de esos alquileres", "en": "30% of the part of the community's tax that corresponds to the income from those lets"}},
        page: "arrendamiento-vivienda-social",
      },
      {
        id: "ar.over-70",
        category: "other",
        title: { es: "Para mayores de 70 años", en: "People aged 70 or over" },
        who: {
          es: "Tener 70 años o más y rendimientos del trabajo o de actividades económicas, no solo del capital.",
          en: "Being 70 or over with income from work or self-employment, not from capital alone.",
        },
        amount: {"kind": "fixed", "amountMinor": 7500},
        baseLimitMinor: 2300000,
        page: "mayores-70-anos",
      },
      {
        id: "ar.small-town-birth",
        category: "family",
        title: { es: "Por nacimiento o adopción del primer y/o segundo hijo en poblaciones de menos de 10.000 habitantes", en: "Birth or adoption of a first or second child in a town of fewer than 10,000 people" },
        who: {
          es: "Residir en un municipio aragonés de menos de 10.000 habitantes el año del nacimiento o la adopción y el anterior. 150 € por el segundo hijo; 200 € y 300 € con renta baja. No se suma a la de discapacidad del mismo hijo.",
          en: "Living in a municipality of Aragón of fewer than 10,000 people in the year of the birth or adoption and the one before. 150 € for the second child; 200 € and 300 € with low income. It cannot be added to the disability credit for the same child.",
        },
        amount: {"kind": "fixed", "amountMinor": 10000},
        baseLimitMinor: 2300000,
        page: "nacimiento-adopcion-primer-segundo-hijo-10_000",
      },
      {
        id: "ar.nursery",
        category: "family",
        title: { es: "Por gastos de guardería de hijos menores de 3 años", en: "Nursery costs of children under 3" },
        who: {
          es: "Hasta 250 € por hijo, y 125 € el año en que cumple 3. Se paga con tarjeta, transferencia, cheque nominativo o ingreso en cuenta. Con una base del ahorro de 4.000 € como máximo.",
          en: "Up to 250 € per child, and 125 € in the year they turn 3. Payment is by card, transfer, named cheque or bank deposit. With a savings base of 4,000 € at most.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "los gastos de guardería", "en": "the nursery costs"}, "maxMinor": 25000},
        baseLimitMinor: 3499999,
        page: "gastos-guarderia-hijos-menores-3-anos",
      },
      {
        id: "ar.social-economy",
        category: "investment",
        title: { es: "Por inversión en entidades de la economía social", en: "Investment in social-economy bodies" },
        who: {
          es: "Entidad con domicilio en Aragón y al menos una persona empleada a jornada completa. Tu participación no pasa del 40 % y se mantiene cinco años.",
          en: "A body based in Aragón with at least one full-time employee. Your stake stays at 40% or under and is kept five years.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "lo invertido", "en": "the amount invested"}, "maxMinor": 400000},
        page: "inversion-entidades-economia-social",
      },
      {
        id: "ar.tutoring",
        category: "education",
        title: { es: "Por gastos en clases de apoyo o refuerzo", en: "Tutoring and support classes" },
        who: {
          es: "Clases extraescolares de apoyo de tus descendientes, con factura y pago por banco, menos las ayudas públicas. Hasta 100 € por hijo en individual con una base de hasta 6.500 €; 300 € en familia numerosa.",
          en: "After-school support classes for your children, with an invoice and bank payment, less public aid. Up to 100 € per child on a single return with a base of up to 6,500 €; 300 € for a large family.",
        },
        amount: {"kind": "percent", "percent": 25, "of": {"es": "lo pagado por las clases", "en": "the cost of the classes"}, "maxMinor": 30000},
        page: "gastos-clases-apoyo-refuerzo",
      },
      {
        id: "ar.independent-living",
        category: "education",
        title: { es: "Por gastos en formación para la autonomía y la vida independiente de menores con discapacidad", en: "Training for the independent living of children with a disability" },
        who: {
          es: "Descendientes menores con una discapacidad del 65 % o más, con factura y pago trazable, menos las ayudas públicas. Entre 50 € y 100 € por hijo en individual según la renta; 300 € en familia numerosa.",
          en: "Children under 18 with a disability of 65% or more, with an invoice and traceable payment, less public aid. Between 50 € and 100 € per child on a single return depending on income; 300 € for a large family.",
        },
        amount: {"kind": "percent", "percent": 25, "of": {"es": "lo pagado por la formación", "en": "the cost of the training"}, "maxMinor": 30000},
        page: "gastos-formacion-autonomia-vida-independiente",
      },
      {
        id: "ar.depopulated-residence",
        category: "other",
        title: { es: "Por residencia en determinados municipios", en: "Living in certain municipalities" },
        who: {
          es: "Fijar tu residencia habitual, el año y los cuatro siguientes, en un asentamiento en riesgo extremo de despoblación. Con una base del ahorro de 4.000 € como máximo.",
          en: "Setting up your main home, for the year and the four after it, in a settlement at extreme risk of depopulation. With a savings base of 4,000 € at most.",
        },
        amount: {"kind": "fixed", "amountMinor": 60000},
        baseLimitMinor: 3499999,
        page: "residencia-determinados-municipios",
      },
    ],
  },
  sources: [
    {
      title: "Manual práctico de Renta 2025. Parte 2. Deducciones autonómicas: Comunidad Autónoma de Aragón",
      publisher: "Agencia Tributaria",
      url: `${folderUrl}.html`,
      consultedOn,
    },
  ],
  assumptions: regionalCreditsAssumptions,
  status: "reviewed",
  pendingLegalBasis: regionalCreditsPending,
};
