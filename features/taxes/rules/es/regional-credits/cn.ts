import type { RegionalCreditsValue } from "@/features/taxes/regional-credits";
import type { TaxRule } from "@/features/taxes/rules/types";
import { regionalCreditsAssumptions, regionalCreditsPending, regionalCreditsSubject } from "@/features/taxes/rules/es/regional-credits/shared";

const consultedOn = "2026-12-10";
const folderUrl =
  "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-canarias";

/**
 * Canarias: the twenty-seven credits of the 2025 manual, in its order. The two pages of that chapter that are
 * not credits (proof of gifts, common limits) are left out.
 * Its usual income limit is 46,455 EUR of general base plus savings base on a single return.
 */
export const regionalCreditsCn2026: TaxRule<RegionalCreditsValue> = {
  id: "es.irpf.regional-credits.cn.2026",
  jurisdiction: "ES",
  subject: regionalCreditsSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    community: "CN",
    manualYear: 2025,
    folderUrl,
    credits: [
      {
        id: "cn.donations-ecology",
        category: "donations",
        title: { es: "Por donaciones con finalidad ecológica", en: "Gifts for the environment" },
        who: {
          es: "Donaciones de dinero a entidades públicas, cabildos, municipios o entidades ambientales sin ánimo de lucro inscritas en Canarias. Hasta 150 € y sin pasar del 10 % de la cuota íntegra autonómica.",
          en: "Money gifts to public bodies, island councils, municipalities or environmental non-profits registered in Canarias. Up to 150 € and no more than 10% of the community's tax.",
        },
        amount: {"kind": "percent", "percent": 10, "of": {"es": "lo donado", "en": "the gifts"}, "maxMinor": 15000, "quotaLimitPercent": 10},
        page: "donaciones-finalidad-ecologica",
      },
      {
        id: "cn.donations-heritage",
        category: "donations",
        title: { es: "Por donaciones para la rehabilitación o conservación del patrimonio histórico de Canarias", en: "Gifts to restore or preserve the historic heritage of Canarias" },
        who: {
          es: "Donativos a Administraciones Públicas, a la Iglesia católica y confesiones con acuerdo de cooperación, o a fundaciones y asociaciones dedicadas al patrimonio. Hasta 150 € y sin pasar del 10 % de la cuota íntegra autonómica.",
          en: "Gifts to public administrations, the Catholic Church and faiths with a cooperation agreement, or foundations and associations devoted to heritage. Up to 150 € and no more than 10% of the community's tax.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "lo donado", "en": "the gifts"}, "maxMinor": 15000, "quotaLimitPercent": 10},
        page: "donaciones-rehabilitacion-conservacion-patrimonio-historico-canarias",
      },
      {
        id: "cn.donations-culture",
        category: "donations",
        title: { es: "Por donaciones y aportaciones para fines culturales, deportivos, investigación o docencia", en: "Gifts and contributions for culture, sport, research or teaching" },
        who: {
          es: "Se cuentan hasta 50.000 € donados a administraciones, universidades y centros de investigación, y hasta 3.000 € a empresas culturales o científicas con fondos propios inferiores a 300.000 €.",
          en: "Up to 50,000 € given to administrations, universities and research centres count, and up to 3,000 € to cultural or scientific companies with equity under 300,000 €.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo donado o aportado", "en": "the gifts or contributions"}, "quotaLimitPercent": 5},
        page: "donaciones-fines-culturales-deportivos-investigacion-docencia",
      },
      {
        id: "cn.donations-nonprofits",
        category: "donations",
        title: { es: "Por donaciones a entidades sin ánimo de lucro", en: "Gifts to non-profit bodies" },
        who: {
          es: "Donativos a entidades de la Ley 49/2002: 20 % de los primeros 150 € y 15 % del resto, o 17,5 % del resto si en los dos años anteriores donaste lo mismo o más a la misma entidad. Lo donado cuenta hasta el 10 % de tu base liquidable.",
          en: "Gifts to bodies under Law 49/2002: 20% of the first 150 € and 15% of the rest, or 17.5% of the rest if in the two previous years you gave the same or more to the same body. Gifts count up to 10% of your taxable base.",
        },
        amount: {"kind": "formula", "text": {"es": "20 % de los primeros 150 € donados y 15 % del resto", "en": "20% of the first 150 € given and 15% of the rest"}},
        page: "donaciones-entidades-sin-animo-lucro",
      },
      {
        id: "cn.heritage-buildings",
        category: "housing",
        title: { es: "Por cantidades destinadas por sus titulares a la restauración, rehabilitación o reparación de bienes inmuebles declarados de interés cultural", en: "Restoring, rehabilitating or repairing your buildings declared of cultural interest" },
        who: {
          es: "Obras autorizadas por el órgano competente en un inmueble situado en Canarias y declarado Bien de Interés Cultural.",
          en: "Works authorised by the competent body on a building in Canarias declared of cultural interest.",
        },
        amount: {"kind": "percent", "percent": 10, "of": {"es": "lo destinado a las obras", "en": "the amount spent on the works"}, "quotaLimitPercent": 10},
        page: "cantidades-restaur-rehabilitacion-rep-inmuebles-cultural",
      },
      {
        id: "cn.higher-studies",
        category: "education",
        title: { es: "Por gastos de estudios de educación superior", en: "Higher education costs" },
        who: {
          es: "Por cada descendiente soltero menor de 25 años que depende de ti, con rentas de hasta 8.000 €, que cursa un año completo o 30 créditos fuera de su isla. 1.920 € si tu base liquidable es inferior a 37.062 €; 900 € si estudia en la misma isla pero se traslada a otro municipio. No pasa del 40 % de la cuota íntegra autonómica.",
          en: "For each unmarried child under 25 who depends on you, with income up to 8,000 €, taking a full year or 30 credits away from their island. 1,920 € if your taxable base is under 37,062 €; 900 € if they study on the same island but move to another municipality. It stops at 40% of the community's tax.",
        },
        amount: {"kind": "fixed", "amountMinor": 180000},
        baseLimitMinor: 4645500,
        page: "gastos-estudios-educacion-superior",
      },
      {
        id: "cn.school-costs",
        category: "education",
        title: { es: "Por gastos de estudios no superiores", en: "School costs below higher education" },
        who: {
          es: "Libros y material didáctico, transporte, uniforme y comedor escolar. Hasta 133 € por el primer descendiente y 66 € por cada uno de los siguientes.",
          en: "Books and teaching materials, transport, uniform and school meals. Up to 133 € for the first child and 66 € for each of the others.",
        },
        amount: {"kind": "full", "of": {"es": "esos gastos", "en": "those costs"}, "maxMinor": 13300},
        baseLimitMinor: 4645500,
        page: "gastos-estudios-no-superiores",
      },
      {
        id: "cn.island-move",
        category: "other",
        title: { es: "Por trasladar la residencia habitual a otra isla del Archipiélago para realizar una actividad laboral por cuenta ajena o una actividad económica", en: "Moving your home to another island of the archipelago to work or run a business" },
        who: {
          es: "El año del traslado y el siguiente, si permaneces en la isla de destino ese año y los tres siguientes.",
          en: "The year of the move and the next, if you stay on the new island that year and the three after it.",
        },
        amount: {"kind": "fixed", "amountMinor": 30000},
        baseLimitMinor: 4645500,
        page: "trasladar-residencia-habitual-otra-isla-ae",
      },
      {
        id: "cn.new-companies",
        category: "investment",
        title: { es: "Por inversión en la adquisición de acciones y participaciones sociales de nuevas entidades o de reciente creación", en: "Investment in shares of new or recently created companies" },
        who: {
          es: "Constitución o ampliación de capital de sociedades con domicilio social y fiscal en Canarias. Tu participación no pasa del 40 %, no ejerces funciones ejecutivas y la mantienes tres años. 30 % y hasta 6.000 € en sociedades de universidades o centros de investigación, laborales y cooperativas.",
          en: "Setting up or increasing the capital of companies with registered and tax address in Canarias. Your stake stays at 40% or under, you hold no executive role and you keep it three years. 30% and up to 6,000 € for companies of universities or research centres, worker-owned companies and cooperatives.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "lo invertido en el año", "en": "the amount invested in the year"}, "maxMinor": 400000},
        page: "inversion-adquisicion-acciones-participaciones-sociales",
      },
      {
        id: "cn.birth",
        category: "family",
        title: { es: "Por nacimiento o adopción de hijos", en: "Birth or adoption of children" },
        who: {
          es: "265 € por el primer o segundo hijo, 530 € por el tercero, 796 € por el cuarto y 928 € por el quinto o siguientes, si convive contigo. Más 600 € o 1.100 € si tiene una discapacidad del 65 % o más. Entre los progenitores con derecho que declaran por separado se reparte a partes iguales.",
          en: "265 € for the first or second child, 530 € for the third, 796 € for the fourth and 928 € for the fifth or later, if the child lives with you. Plus 600 € or 1,100 € with a disability of 65% or more. Parents with the right who file separately split it equally.",
        },
        amount: {"kind": "fixed", "amountMinor": 26500, "per": "newborn"},
        shared: true,
        baseLimitMinor: 4645500,
        page: "nacimiento-adopcion-hijos",
      },
      {
        id: "cn.disability-over-65",
        category: "family",
        title: { es: "Por contribuyentes con discapacidad y mayores de 65 años", en: "Taxpayers with a disability and those over 65" },
        who: {
          es: "400 € con una discapacidad del 33 % o más y 160 € por tener más de 65 años. Las dos se pueden sumar.",
          en: "400 € with a disability of 33% or more and 160 € for being over 65. The two can be added.",
        },
        amount: {"kind": "fixed", "amountMinor": 40000},
        baseLimitMinor: 4645500,
        page: "contribuyentes-discapacidad-mayores-65-anos",
      },
      {
        id: "cn.foster-care",
        category: "family",
        title: { es: "Por acogimiento de menores", en: "Fostering children" },
        who: {
          es: "Por cada menor en acogimiento familiar de urgencia, temporal o permanente que convive contigo todo el año; si es menos tiempo, en proporción a los días. No si lo adoptas ese año.",
          en: "For each child in urgent, temporary or permanent foster care who lives with you all year; for less time, in proportion to the days. Not if you adopt the child that year.",
        },
        amount: {"kind": "fixed", "amountMinor": 33000},
        page: "acogimiento-menores",
      },
      {
        id: "cn.single-parent",
        category: "family",
        title: { es: "Por familias monoparentales", en: "Single-parent families" },
        who: {
          es: "Tener a tu cargo descendientes que conviven contigo, con rentas de hasta 8.000 €, sin convivir con nadie más salvo ascendientes.",
          en: "Having dependent children who live with you, with income up to 8,000 €, and living with nobody else except parents or grandparents.",
        },
        amount: {"kind": "fixed", "amountMinor": 13300},
        baseLimitMinor: 4645500,
        page: "familias-monoparentales",
      },
      {
        id: "cn.nursery",
        category: "family",
        title: { es: "Por gastos de custodia en guarderías", en: "Nursery costs" },
        who: {
          es: "Guardería autorizada de hijos menores de 3 años que conviven contigo, con factura. Hasta 530 € al año por cada niño.",
          en: "An authorised nursery for children under 3 who live with you, with an invoice. Up to 530 € a year per child.",
        },
        amount: {"kind": "percent", "percent": 18, "of": {"es": "lo pagado a la guardería", "en": "the nursery fees"}, "maxMinor": 53000},
        baseLimitMinor: 4645500,
        page: "gastos-custodia-guarderias",
      },
      {
        id: "cn.large-family",
        category: "family",
        title: { es: "Por familia numerosa", en: "Large family" },
        who: {
          es: "597 € con título de familia numerosa general y 796 € con el especial. 1.326 € o 1.459 € si el cónyuge o un descendiente incluido en el título tiene una discapacidad del 65 % o más.",
          en: "597 € with a general large-family title and 796 € with the special one. 1,326 € or 1,459 € if the spouse or a child on the title has a disability of 65% or more.",
        },
        amount: {"kind": "fixed", "amountMinor": 59700},
        page: "familia-numerosa",
      },
      {
        id: "cn.home-purchase",
        category: "housing",
        title: { es: "Por inversión en vivienda habitual", en: "Investment in your home" },
        who: {
          es: "5 % con una base inferior a 26.035 € y 3,5 % desde ahí hasta 46.455 €; 5,5 % y 4 % si tienes menos de 40 años. Sobre un máximo de 6.000 € al año.",
          en: "5% with a base under 26,035 € and 3.5% from there up to 46,455 €; 5.5% and 4% if you are under 40. On up to 6,000 € a year.",
        },
        amount: {"kind": "percent", "percent": 5, "of": {"es": "lo invertido en el año", "en": "the amount invested in the year"}, "basisMaxMinor": 600000, "quotaLimitPercent": 15},
        baseLimitMinor: 4645500,
        page: "inversion-vivienda-habitual",
      },
      {
        id: "cn.energy-works",
        category: "housing",
        title: { es: "Por obras de rehabilitación energética de la vivienda habitual", en: "Energy renovation works on your home" },
        who: {
          es: "Obras en tu vivienda habitual en propiedad, con certificado energético antes y después, factura y pago que no sea en efectivo. No cuentan garajes, jardines, muebles ni electrodomésticos.",
          en: "Works on the home you own, with an energy certificate before and after, an invoice and payment other than cash. Garages, gardens, furniture and appliances do not count.",
        },
        amount: {"kind": "percent", "percent": 12, "of": {"es": "lo pagado por las obras", "en": "the cost of the works"}, "basisMaxMinor": 700000, "quotaLimitPercent": 10},
        page: "obras-rehabilitacion-energetica-vivienda-habitual",
      },
      {
        id: "cn.disability-works",
        category: "housing",
        title: { es: "Por obras de adecuación de la vivienda habitual por personas con discapacidad", en: "Adapting the home for people with a disability" },
        who: {
          es: "Obras necesarias para la accesibilidad de una persona con una discapacidad del 65 % o más. 18 % si tiene más de 65 años.",
          en: "Works needed for the accessibility of a person with a disability of 65% or more. 18% if the person is over 65.",
        },
        amount: {"kind": "percent", "percent": 14, "of": {"es": "lo pagado por las obras", "en": "the cost of the works"}, "basisMaxMinor": 1500000, "quotaLimitPercent": 15},
        page: "obras-adecuacion-vivienda-habitual-personas-discapacidad",
      },
      {
        id: "cn.rent",
        category: "housing",
        title: { es: "Por alquiler de vivienda habitual", en: "Rent of your home" },
        who: {
          es: "Contrato de un año o más por tu vivienda habitual, con un alquiler que supera el 10 % de tu base. El máximo sube a 760 € si tienes menos de 40 años, o 75 o más.",
          en: "A contract of a year or more for your home, with a rent above 10% of your base. The ceiling rises to 760 € if you are under 40, or 75 or over.",
        },
        amount: {"kind": "percent", "percent": 24, "of": {"es": "lo pagado por el alquiler", "en": "the rent paid"}, "fact": "home-rent", "maxMinor": 74000, "minRentSharePercent": 10, "young": {"maxAge": 39, "percent": 24, "maxMinor": 76000}},
        baseLimitMinor: 4645500,
        page: "alquiler-vivienda-habitual",
      },
      {
        id: "cn.rent-dation",
        category: "housing",
        title: { es: "Por arrendamiento de vivienda habitual vinculado a determinadas operaciones de dación en pago", en: "Rent of your home after handing it over in payment of the mortgage" },
        who: {
          es: "Haber entregado tu vivienda a la entidad acreedora o a una filial y seguir en ella como inquilino con opción de compra.",
          en: "Having handed your home over to the lender or a subsidiary and staying in it as a tenant with an option to buy.",
        },
        amount: {"kind": "percent", "percent": 25, "of": {"es": "lo pagado por ese alquiler", "en": "that rent"}, "maxMinor": 120000},
        baseLimitMinor: 4645500,
        page: "arrendamiento-vivienda-habitual-vinculado-operaciones-pago",
      },
      {
        id: "cn.landlord-fitting",
        category: "housing",
        title: { es: "Por gastos derivados de la adecuación de un inmueble con destino al arrendamiento como vivienda habitual", en: "Costs of fitting out a property to let as a home" },
        who: {
          es: "Reparación y conservación, formalización del contrato, primas de seguros por daños e impagos y certificado energético, con factura. Hasta 150 € por cada inmueble alquilado.",
          en: "Repairs and upkeep, drawing up the contract, insurance premiums for damage and unpaid rent, and the energy certificate, with an invoice. Up to 150 € per property let.",
        },
        amount: {"kind": "percent", "percent": 10, "of": {"es": "esos gastos", "en": "those costs"}, "maxMinor": 15000},
        page: "gastos-derivados-adecuacion-inmueble-destino-arrendamiento",
      },
      {
        id: "cn.landlord-insurance",
        category: "housing",
        title: { es: "Por gastos en primas de seguros de crédito para cubrir impagos de rentas de arrendamientos de vivienda (deducción del arrendador)", en: "Credit insurance premiums against unpaid housing rent (landlords)" },
        who: {
          es: "Contrato de un año o más, fianza depositada en el órgano canario, alquiler mensual de hasta 800 € y rentas declaradas como rendimientos del capital inmobiliario.",
          en: "A contract of a year or more, the deposit lodged with the Canarias body, a monthly rent of up to 800 € and the rent declared as property income.",
        },
        amount: {"kind": "percent", "percent": 75, "of": {"es": "las primas del seguro", "en": "the insurance premiums"}, "maxMinor": 15000},
        page: "gastos-primas-seguros-credito-cubrir-impagos",
      },
      {
        id: "cn.new-letting",
        category: "housing",
        title: { es: "Por la puesta de viviendas en el mercado de arrendamiento de viviendas habituales", en: "Putting homes on the long-term rental market" },
        who: {
          es: "1.000 € por cada vivienda, hasta cinco, que tenías vacía el año anterior y alquilas como vivienda habitual con un contrato de tres años o más, sin que sea actividad económica ni el inquilino tu cónyuge o un pariente hasta el tercer grado.",
          en: "1,000 € for each home, up to five, that was empty the year before and that you let as a main home on a contract of three years or more, not as a business and not to your spouse or a relative up to the third degree.",
        },
        amount: {"kind": "fixed", "amountMinor": 100000},
        page: "puesta-viviendas-mercado-arrendamiento-viviendas-habituales",
      },
      {
        id: "cn.unemployed",
        category: "other",
        title: { es: "Por contribuyentes desempleados", en: "Unemployed taxpayers" },
        who: {
          es: "Más de seis meses en desempleo en el año, con rendimientos del trabajo de más de 15.876 € y hasta 22.000 €, y una base, sin contar el trabajo, de hasta 1.600 €.",
          en: "More than six months unemployed in the year, with employment income over 15,876 € and up to 22,000 €, and a base, leaving employment out, of up to 1,600 €.",
        },
        amount: {"kind": "fixed", "amountMinor": 12000},
        page: "contribuyentes-desempleados",
      },
      {
        id: "cn.health-costs",
        category: "other",
        title: { es: "Por gasto de enfermedad", en: "Health costs" },
        who: {
          es: "Honorarios de profesionales sanitarios, salvo farmacia, y aparatos que suplen deficiencias físicas, gafas y lentillas incluidas, con factura y pago que no sea en efectivo. Hasta 600 € con más de 65 años o una discapacidad del 65 % o más. Por encima de una base de 46.455 € el máximo es de 150 €.",
          en: "Fees of health professionals, pharmacy excluded, and devices that make up for physical impairments, glasses and contact lenses included, with an invoice and payment other than cash. Up to 600 € over 65 or with a disability of 65% or more. Above a base of 46,455 € the ceiling is 150 €.",
        },
        amount: {"kind": "percent", "percent": 12, "of": {"es": "esos gastos", "en": "those costs"}, "maxMinor": 50000},
        page: "gasto-enfermedad",
      },
      {
        id: "cn.dependent-relatives",
        category: "family",
        title: { es: "Por familiares dependientes con discapacidad", en: "Dependent relatives with a disability" },
        who: {
          es: "Por cada ascendiente o descendiente con una discapacidad del 65 % o más.",
          en: "For each parent, grandparent or child with a disability of 65% or more.",
        },
        amount: {"kind": "fixed", "amountMinor": 60000},
        baseLimitMinor: 4645500,
        page: "familiares-dependientes-discapacidad",
      },
      {
        id: "cn.household-employees",
        category: "family",
        title: { es: "Por cuotas satisfechas a la Seguridad Social por la contratación de empleados o empleadas de hogar", en: "Social Security contributions for household employees" },
        who: {
          es: "Tener derecho al mínimo por descendientes y rendimientos del trabajo o de actividades, o 75 años o más, o más de 65 con una discapacidad.",
          en: "Having the right to the allowance for descendants and income from work or a business, or being 75 or over, or over 65 with a disability.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "las cuotas pagadas", "en": "the contributions paid"}, "maxMinor": 50000},
        page: "cuotas-satisfechas-seguridad-social-contratacion-hogar",
      },
    ],
  },
  sources: [
    {
      title: "Manual práctico de Renta 2025. Parte 2. Deducciones autonómicas: Comunidad Autónoma de Canarias",
      publisher: "Agencia Tributaria",
      url: `${folderUrl}.html`,
      consultedOn,
    },
  ],
  assumptions: regionalCreditsAssumptions,
  status: "reviewed",
  pendingLegalBasis: regionalCreditsPending,
};
