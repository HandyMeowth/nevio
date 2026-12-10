import type { RegionalCreditsValue } from "@/features/taxes/regional-credits";
import type { TaxRule } from "@/features/taxes/rules/types";
import { regionalCreditsAssumptions, regionalCreditsPending, regionalCreditsSubject } from "@/features/taxes/rules/es/regional-credits/shared";

const consultedOn = "2026-12-10";
const folderUrl =
  "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-illes-balears";

/**
 * Illes Balears: the twenty-four credits of the 2025 manual, in its order.
 * Its usual income limit is 33,000 EUR of general base plus savings base on a single return. Where the page
 * raises it for large and single-parent families, the highest limit is kept, so no family is ruled out wrongly,
 * and the rent credit is only worked out up to the usual 33,000 EUR: between the two it is to be checked.
 */
export const regionalCreditsIb2026: TaxRule<RegionalCreditsValue> = {
  id: "es.irpf.regional-credits.ib.2026",
  jurisdiction: "ES",
  subject: regionalCreditsSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    community: "IB",
    manualYear: 2025,
    folderUrl,
    credits: [
      {
        id: "ib.home-sustainability",
        category: "housing",
        title: { es: "Por determinadas inversiones de mejora de la sostenibilidad en la vivienda habitual", en: "Certain investments to make your home more sustainable" },
        who: {
          es: "Inversiones que suben un nivel la calificación energética de tu vivienda habitual, con certificado antes y después. También para quien la alquila con contrato anual y fianza depositada.",
          en: "Investments that raise your home's energy rating by one level, with a certificate before and after. Also for whoever lets it on a yearly contract with the deposit lodged.",
        },
        amount: {"kind": "percent", "percent": 50, "of": {"es": "lo invertido en el año", "en": "the amount invested in the year"}, "basisMaxMinor": 1000000},
        baseLimitMinor: 3300000,
        page: "determinadas-inversiones-mejora-sostenibilidad-vivienda-habitual",
      },
      {
        id: "ib.rent",
        category: "housing",
        title: { es: "Por arrendamiento de la vivienda habitual en el territorio de las Illes Balears", en: "Rent of your home in the Illes Balears" },
        who: {
          es: "Tener menos de 36 años, o más de 65 sin actividad laboral o profesional, con un contrato de un año o más. 20 % y hasta 650 € con menos de 30 años, una discapacidad del 33 % o más, familia numerosa, monoparental con dos o más hijos, o siendo autónomo con 183 días de alta en el año. El límite de renta sube en familias numerosas y monoparentales.",
          en: "Being under 36, or over 65 with no work or professional activity, with a contract of a year or more. 20% and up to 650 € under 30, with a disability of 33% or more, a large family, a single parent with two or more children, or being self-employed with 183 days registered in the year. The income limit rises for large and single-parent families.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo pagado por el alquiler", "en": "the rent paid"}, "fact": "home-rent", "maxMinor": 53000},
        maxAge: 35,
        baseLimitMinor: 4290000,
        taperFromMinor: 3300000,
        page: "arrendamiento-vivienda-habitual",
      },
      {
        id: "ib.emergency-aid",
        category: "other",
        title: { es: "Por determinadas subvenciones y ayudas otorgadas por razón de una declaración de zona afectada gravemente por una emergencia de protección civil", en: "Aid granted in an area declared seriously affected by a civil-protection emergency" },
        who: {
          es: "Haber recibido una ayuda del Govern por los daños de una emergencia declarada por el Consejo de Ministros, incluida en tu base.",
          en: "Having received aid from the regional government for the damage of an emergency declared by the Council of Ministers, included in your base.",
        },
        amount: {"kind": "formula", "text": {"es": "El tipo medio de gravamen aplicado al importe de la ayuda", "en": "The average tax rate applied to the amount of the aid"}},
        page: "subvenciones-ayudas-declaracion-zona-afectada-emergencia",
      },
      {
        id: "ib.textbooks",
        category: "education",
        title: { es: "Por gastos de adquisición de libros de texto", en: "Textbooks" },
        who: {
          es: "Hasta 220 € por hijo. 350 € si tienes menos de 30 años o una discapacidad del 33 % o más, o sois familia numerosa o monoparental. El límite de renta sube en familias numerosas y monoparentales.",
          en: "Up to 220 € per child. 350 € if you are under 30 or have a disability of 33% or more, or are a large or single-parent family. The income limit rises for large and single-parent families.",
        },
        amount: {"kind": "full", "of": {"es": "lo pagado por los libros de texto", "en": "the cost of the textbooks"}, "maxMinor": 22000},
        baseLimitMinor: 4290000,
        page: "gastos-adquisicion-libros-texto",
      },
      {
        id: "ib.languages",
        category: "education",
        title: { es: "Por gastos de aprendizaje extraescolar de idiomas extranjeros", en: "After-school foreign-language lessons" },
        who: {
          es: "Hasta 110 € por cada hijo que da derecho al mínimo por descendientes.",
          en: "Up to 110 € for each child who gives the right to the allowance for descendants.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "esos gastos", "en": "those costs"}, "maxMinor": 11000},
        baseLimitMinor: 3300000,
        page: "gastos-aprendizaje-extraescolar-idiomas-extranjeros",
      },
      {
        id: "ib.studies-off-island",
        category: "education",
        title: { es: "Para cursar estudios de educación superior fuera de la isla de residencia habitual", en: "Higher education away from your home island" },
        who: {
          es: "Por cada descendiente que depende de ti, con rentas de hasta 8.000 €, que cursa un año completo o 30 créditos de estudios superiores fuera de la isla. No pasa del 50 % de tu cuota íntegra autonómica.",
          en: "For each child who depends on you, with income up to 8,000 €, who takes a full year or 30 credits of higher education off the island. It stops at 50% of the community's tax.",
        },
        amount: {"kind": "fixed", "amountMinor": 180000},
        baseLimitMinor: 3300000,
        page: "cursar-estudios-educacion-superior-fuera-habitual",
      },
      {
        id: "ib.landlord-insurance",
        category: "housing",
        title: { es: "Para el arrendador de bienes inmuebles destinados a vivienda permanente en el territorio de las Illes Balears. Primas de seguros", en: "Landlords of permanent homes in the Illes Balears: insurance premiums" },
        who: {
          es: "Seguro que cubre los impagos del alquiler, con un contrato de un año o más con el mismo inquilino y la fianza depositada en el Instituto Balear de la Vivienda.",
          en: "Insurance covering unpaid rent, with a contract of a year or more with the same tenant and the deposit lodged with the Instituto Balear de la Vivienda.",
        },
        amount: {"kind": "percent", "percent": 75, "of": {"es": "las primas del seguro", "en": "the insurance premiums"}, "maxMinor": 44000},
        baseLimitMinor: 5280000,
        page: "arrendamiento-bienes-inmuebles-primas-seguros",
      },
      {
        id: "ib.landlord-costs",
        category: "housing",
        title: { es: "Para el arrendador de bienes inmuebles destinados a vivienda permanente en el territorio de las Illes Balears. Otros gastos", en: "Landlords of permanent homes in the Illes Balears: other costs" },
        who: {
          es: "Seguros, reparación, comunidad, tributos, contratos y certificados energéticos, con un contrato de un año, la fianza depositada y una renta de hasta 15 € por metro cuadrado. Hasta 1.800 € si alquilas a la Administración balear.",
          en: "Insurance, repairs, community fees, taxes, contracts and energy certificates, with a one-year contract, the deposit lodged and a rent of up to 15 € per square metre. Up to 1,800 € if you let to the Balearic administration.",
        },
        amount: {"kind": "percent", "percent": 50, "of": {"es": "esos gastos", "en": "those costs"}, "maxMinor": 150000},
        baseLimitMinor: 5280000,
        page: "arrendamiento-bienes-inmuebles-otros-gastos",
      },
      {
        id: "ib.rent-work-move",
        category: "housing",
        title: { es: "Por arrendamiento de vivienda en el territorio de las Illes Balears derivado del traslado temporal de residencia por motivos laborales", en: "Rent after a temporary move to another island for work" },
        who: {
          es: "Trasladarte a otra isla por trabajo hasta tres años, con la fianza depositada y el arrendador identificado.",
          en: "Moving to another island for work for up to three years, with the deposit lodged and the landlord identified.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo pagado por ese alquiler", "en": "that rent"}, "maxMinor": 44000},
        baseLimitMinor: 3300000,
        page: "arrendamiento-illes-balears-derivado-traslado-laboral",
      },
      {
        id: "ib.occupied-home",
        category: "housing",
        title: { es: "Para compensar los gastos derivados de una vivienda ocupada ilegalmente o por razón de suspensión del lanzamiento", en: "Costs of a home that is illegally occupied or whose eviction is suspended" },
        who: {
          es: "Ser propietario de una vivienda ocupada ilegalmente, o con el desahucio suspendido por la vulnerabilidad del inquilino: IBI, tasa de residuos, suministros, comunidad, mantenimiento y costas. Hasta 500 € por declaración.",
          en: "Owning a home that is illegally occupied, or whose eviction is suspended because of the tenant's vulnerability: property tax, waste fee, utilities, community fees, upkeep and court costs. Up to 500 € per return.",
        },
        amount: {"kind": "percent", "percent": 40, "of": {"es": "esos gastos", "en": "those costs"}, "maxMinor": 50000},
        baseLimitMinor: 3300000,
        page: "compensar-gastos-derivados-vivienda-ocupada-ilegalmente",
      },
      {
        id: "ib.donations-research",
        category: "donations",
        title: { es: "Por donaciones a determinadas entidades destinadas a la investigación, el desarrollo científico o tecnológico, o la innovación", en: "Gifts to certain bodies for research, scientific or technological development, or innovation" },
        who: {
          es: "Donaciones de dinero a la Administración balear, a la Universitat de les Illes Balears o a determinadas entidades sin ánimo de lucro.",
          en: "Money gifts to the Balearic administration, the Universitat de les Illes Balears or certain non-profit bodies.",
        },
        amount: {"kind": "percent", "percent": 25, "of": {"es": "lo donado", "en": "the gifts"}, "quotaLimitPercent": 15},
        page: "donaciones-determinadas-entidades-destinadas-investigacion",
      },
      {
        id: "ib.patronage-culture",
        category: "donations",
        title: { es: "Por donaciones, cesiones de uso o contratos de comodato y convenios de colaboración empresarial, relativos al mecenazgo cultural, científico y de desarrollo tecnológico y al consumo cultural", en: "Gifts, loans for use and sponsorship agreements for cultural, scientific and technological patronage" },
        who: {
          es: "25 % y hasta 1.200 € en proyectos públicos del Govern. Las cesiones de más de un año cuentan tres ejercicios como máximo.",
          en: "25% and up to 1,200 € for the regional government's public projects. Loans for use of more than a year count for three years at most.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo donado o cedido", "en": "the gifts or loans"}, "maxMinor": 66000},
        baseLimitMinor: 3300000,
        page: "donaciones-cesiones-comodato-cv-colaboracion-cultural",
      },
      {
        id: "ib.patronage-sport",
        category: "donations",
        title: { es: "Por donaciones, cesiones de uso o contratos de comodato y convenios de colaboración, relativos al mecenazgo deportivo", en: "Gifts, loans for use and agreements for sports patronage" },
        who: {
          es: "El máximo es común a todas las aportaciones del año. Las cesiones de más de un año cuentan tres ejercicios como máximo.",
          en: "The ceiling covers all the year's contributions together. Loans for use of more than a year count for three years at most.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo donado o cedido", "en": "the gifts or loans"}, "maxMinor": 66000},
        baseLimitMinor: 3300000,
        page: "donaciones-cesiones-comodato-cv-colaboracion-deportivo",
      },
      {
        id: "ib.donations-language",
        category: "donations",
        title: { es: "Por donaciones a determinadas entidades que tengan por objeto el fomento de la lengua catalana", en: "Gifts to certain bodies that promote the Catalan language" },
        who: {
          es: "Donaciones de dinero a la Administración balear, a la universidad, a centros de investigación o de enseñanzas artísticas superiores, o a entidades sin ánimo de lucro.",
          en: "Money gifts to the Balearic administration, the university, research or higher arts-education centres, or non-profit bodies.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo donado", "en": "the gifts"}, "quotaLimitPercent": 10},
        page: "donaciones-entidades-objeto-fomento-lengua-catalana",
      },
      {
        id: "ib.donations-third-sector",
        category: "donations",
        title: { es: "Por donaciones a entidades del tercer sector", en: "Gifts to third-sector bodies" },
        who: {
          es: "Donaciones de dinero a entidades sin ánimo de lucro del tercer sector inscritas en el registro autonómico.",
          en: "Money gifts to non-profit third-sector bodies on the regional register.",
        },
        amount: {"kind": "percent", "percent": 25, "of": {"es": "lo donado", "en": "the gifts"}, "maxMinor": 16500},
        page: "donaciones-entidades-tercer-sector",
      },
      {
        id: "ib.disability",
        category: "family",
        title: { es: "Para los declarantes con discapacidad física, psíquica o sensorial o con descendientes con esta condición", en: "Taxpayers with a physical, mental or sensory disability, or with children who have one" },
        who: {
          es: "Por ti y por cada miembro de tu unidad familiar: 88 € con una discapacidad física o sensorial de entre el 33 % y el 65 %; 165 € con el 65 % o más, o con una psíquica del 33 % o más.",
          en: "For you and each member of your family unit: 88 € with a physical or sensory disability between 33% and 65%; 165 € with 65% or more, or with a mental one of 33% or more.",
        },
        amount: {"kind": "fixed", "amountMinor": 8800},
        baseLimitMinor: 3300000,
        page: "declarantes-discapacidad-descendientes-condicion",
      },
      {
        id: "ib.childcare",
        category: "family",
        title: { es: "Por gastos relativos a los descendientes o acogidos menores de seis años por motivos de conciliación", en: "Costs of children under six for work-life balance" },
        who: {
          es: "Guardería, comedor, extraescolares o persona cuidadora de hijos o acogidos menores de seis años. 50 % y hasta 900 € si tienes menos de 36 años o una discapacidad del 33 % o más, o sois familia numerosa. El límite de renta sube en familias numerosas y monoparentales.",
          en: "Nursery, school meals, after-school activities or a carer for children or foster children under six. 50% and up to 900 € if you are under 36 or have a disability of 33% or more, or are a large family. The income limit rises for large and single-parent families.",
        },
        amount: {"kind": "percent", "percent": 40, "of": {"es": "esos gastos", "en": "those costs"}, "maxMinor": 66000},
        baseLimitMinor: 4290000,
        page: "gastos-descendientes-acogidos-menores-seis-conciliacion",
      },
      {
        id: "ib.birth",
        category: "family",
        title: { es: "Por nacimiento", en: "Birth" },
        who: {
          es: "800 € por el primer hijo, 1.000 € por el segundo, 1.200 € por el tercero y 1.400 € por el cuarto o siguientes. Si los dos progenitores tenéis derecho y declaráis por separado, cada uno aplica la mitad. Por encima del límite de renta se aplica la mitad.",
          en: "800 € for the first child, 1,000 € for the second, 1,200 € for the third and 1,400 € for the fourth or later. If both parents have the right and file separately, each takes half. Above the income limit, half applies.",
        },
        amount: {"kind": "fixed", "amountMinor": 80000, "per": "newborn"},
        shared: true,
        page: "nacimiento",
      },
      {
        id: "ib.adoption",
        category: "family",
        title: { es: "Por adopción", en: "Adoption" },
        who: {
          es: "800 € por el primer hijo adoptado, 1.000 € por el segundo, 1.200 € por el tercero y 1.400 € por el cuarto o siguientes. Entre dos contribuyentes que declaran por separado se reparte a partes iguales. El límite de renta sube en familias numerosas y monoparentales.",
          en: "800 € for the first adopted child, 1,000 € for the second, 1,200 € for the third and 1,400 € for the fourth or later. Two taxpayers filing separately split it equally. The income limit rises for large and single-parent families.",
        },
        amount: {"kind": "fixed", "amountMinor": 80000},
        baseLimitMinor: 3960000,
        page: "adopcion",
      },
      {
        id: "ib.elderly-care-costs",
        category: "family",
        title: { es: "Por determinados gastos relativos a personas mayores de 65 años o a personas con discapacidad", en: "Certain costs for people over 65 or with a disability" },
        who: {
          es: "Estancias en residencias o centros de día, comedor y actividades en esos centros, o la contratación de una persona cuidadora. Hasta 660 € al año por persona.",
          en: "Stays in care homes or day centres, meals and activities there, or employing a carer. Up to 660 € a year per person.",
        },
        amount: {"kind": "percent", "percent": 40, "of": {"es": "esos gastos", "en": "those costs"}, "maxMinor": 66000},
        baseLimitMinor: 3300000,
        page: "determinados-gastos-relativos-personas-mayores-discapacidad",
      },
      {
        id: "ib.als-costs",
        category: "family",
        title: { es: "Por gastos derivados de la esclerosis lateral amiotrófica (ELA)", en: "Costs of amyotrophic lateral sclerosis (ALS)" },
        who: {
          es: "Gastos por la ELA que padeces tú o un descendiente o ascendiente a tu cargo, con factura. No cuentan las primas de seguros de salud.",
          en: "Costs of the ALS that you or a dependent child or parent has, with an invoice. Health insurance premiums do not count.",
        },
        amount: {"kind": "full", "of": {"es": "esos gastos", "en": "those costs"}, "maxMinor": 350000},
        baseLimitMinor: 5280000,
        page: "gastos-derivados-esclerosis-lateral-amiotrofica",
      },
      {
        id: "ib.new-companies",
        category: "investment",
        title: { es: "Por inversión en la adquisición de acciones o de participaciones sociales de nuevas entidades o de reciente creación", en: "Investment in shares of new or recently created companies" },
        who: {
          es: "Sociedad con domicilio en las Illes Balears, que factura hasta 2.000.000 € y tiene una persona empleada a jornada completa. Tu participación no pasa del 40 % y se mantiene cuatro años. 50 % y hasta 12.000 € si participan universidades o centros de investigación.",
          en: "A company based in the Illes Balears, with turnover up to 2,000,000 € and one full-time employee. Your stake stays at 40% or under and is kept four years. 50% and up to 12,000 € if universities or research centres take part.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "lo invertido en el año", "en": "the amount invested in the year"}, "maxMinor": 600000},
        page: "inversion-adquisicion-acciones-nuevas-entidades-creacion",
      },
      {
        id: "ib.self-employment",
        category: "other",
        title: { es: "Para el fomento de la autoocupación", en: "Becoming self-employed" },
        who: {
          es: "El año en que te das de alta por primera vez en el censo de empresarios y profesionales, si desarrollas la actividad en las Illes Balears y sigues de alta al menos un año.",
          en: "The year you first register in the census of businesses and professionals, if you carry out the activity in the Illes Balears and stay registered at least a year.",
        },
        amount: {"kind": "fixed", "amountMinor": 100000, "fact": "new-registration"},
        baseLimitMinor: 3300000,
        page: "fomento-autoocupacion",
      },
      {
        id: "ib.hard-to-fill-posts",
        category: "other",
        title: { es: "Por ocupación de plazas declaradas de difícil cobertura en las Illes Balears", en: "Holding a post declared hard to fill in the Illes Balears" },
        who: {
          es: "Cobrar el complemento de difícil cobertura durante más de la mitad del año. El máximo es de 2.000 € o de 1.000 € según el caso.",
          en: "Receiving the hard-to-fill supplement for more than half the year. The ceiling is 2,000 € or 1,000 € depending on the case.",
        },
        amount: {"kind": "percent", "percent": 40, "of": {"es": "los gastos de vivienda o de transporte entre islas", "en": "housing or inter-island transport costs"}, "maxMinor": 200000},
        baseLimitMinor: 5280000,
        page: "ocupacion-plazas-declaradas-dificil-cobertura-balears",
      },
    ],
  },
  sources: [
    {
      title: "Manual práctico de Renta 2025. Parte 2. Deducciones autonómicas: Comunidad Autónoma de las Illes Balears",
      publisher: "Agencia Tributaria",
      url: `${folderUrl}.html`,
      consultedOn,
    },
  ],
  assumptions: regionalCreditsAssumptions,
  status: "reviewed",
  pendingLegalBasis: regionalCreditsPending,
};
