import type { RegionalCreditsValue } from "@/features/taxes/regional-credits";
import type { TaxRule } from "@/features/taxes/rules/types";
import { regionalCreditsAssumptions, regionalCreditsPending, regionalCreditsSubject } from "@/features/taxes/rules/es/regional-credits/shared";

const consultedOn = "2026-12-10";
const folderUrl =
  "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-madrid";

/** Read by the savings screen too, so its cards and this list cannot drift apart. */
export const mdRent = { percent: 30, maxMinor: 123_720, maxAge: 39, baseLimitMinor: 2_641_422, minRentSharePercent: 20 } as const;
export const mdBirth = { perChildMinor: 72_170, baseLimitMinor: 3_093_000 } as const;
export const mdSelfEmploymentMinor = 103_100;

const familyUnitLimit = {
  es: "La suma de las bases de la unidad familiar no puede pasar de 30.930 € por cada miembro.",
  en: "The family unit's bases together cannot exceed 30,930 € for each member.",
} as const;

/** Comunidad de Madrid: the twenty-three credits of the 2025 manual, in its order. */
export const regionalCreditsMd2026: TaxRule<RegionalCreditsValue> = {
  id: "es.irpf.regional-credits.md.2026",
  jurisdiction: "ES",
  subject: regionalCreditsSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    community: "MD",
    manualYear: 2025,
    folderUrl,
    credits: [
      {
        id: "md.birth",
        category: "family",
        title: { es: "Por nacimiento o adopción de hijos", en: "Birth or adoption of children" },
        who: {
          es: "El año del nacimiento o la adopción y los dos siguientes, si convives con el hijo. Si los dos progenitores declaráis por separado, se reparte a partes iguales. La base de la unidad familiar no puede pasar de 61.860 €.",
          en: "The year of the birth or adoption and the two after it, if you live with the child. If both parents file separately, it is split in halves. The family unit's base cannot exceed 61,860 €.",
        },
        amount: { kind: "fixed", amountMinor: mdBirth.perChildMinor, per: "recent-child" },
        shared: true,
        baseLimitMinor: mdBirth.baseLimitMinor,
        page: "nacimiento-adopcion-hijos",
      },
      {
        id: "md.international-adoption",
        category: "family",
        title: { es: "Por adopción internacional de niños", en: "International adoption of children" },
        who: {
          es: "Por cada hijo adoptado en el año mediante adopción internacional. Un 50 % más si el niño convive con los dos padres adoptivos; en declaraciones separadas se reparte a partes iguales. Compatible con la deducción por nacimiento o adopción.",
          en: "For each child adopted in the year through international adoption. 50% more if the child lives with both adoptive parents; on separate returns it is split in halves. It can be added to the birth or adoption credit.",
        },
        amount: { kind: "fixed", amountMinor: 72_170 },
        page: "adopcion-internacional-ninos",
      },
      {
        id: "md.foster-children",
        category: "family",
        title: { es: "Por acogimiento familiar de menores", en: "Foster care of children" },
        who: {
          es: "Menores acogidos más de 183 días en el año, sin contar los adoptados. 618,60 € por el primero, 773,25 € por el segundo y 927,90 € por el tercero o siguientes. En pareja se reparte a partes iguales.",
          en: "Children fostered for more than 183 days in the year, not counting adopted ones. 618.60 € for the first, 773.25 € for the second and 927.90 € for the third or later. A couple splits it in halves.",
        },
        amount: { kind: "fixed", amountMinor: 61_860 },
        baseLimitMinor: 2_641_422,
        page: "acogimiento-familiar-menores",
      },
      {
        id: "md.foster-elderly",
        category: "family",
        title: {
          es: "Por acogimiento no remunerado de mayores de 65 años y/o con discapacidad",
          en: "Unpaid care at home of people over 65 or with a disability",
        },
        who: {
          es: "Por cada persona mayor de 65 años o con una discapacidad del 33 % o más que conviva contigo más de 183 días al año, sin contraprestación y sin ayudas de la Comunidad de Madrid. Un mayor de 65 no puede ser pariente hasta el cuarto grado.",
          en: "For each person over 65 or with a disability of 33% or more who lives with you more than 183 days a year, unpaid and without aid from the Comunidad de Madrid. A person over 65 cannot be a relative up to the fourth degree.",
        },
        amount: { kind: "fixed", amountMinor: 154_650 },
        baseLimitMinor: 2_641_422,
        page: "acogimiento-no-remunerado-mayores-65-anos",
      },
      {
        id: "md.ascendants-care",
        category: "family",
        title: { es: "Por cuidado de ascendientes", en: "Care of parents and grandparents" },
        who: {
          es: "Por cada ascendiente mayor de 65 años o con una discapacidad del 33 % o más por el que puedas aplicar el mínimo por ascendientes. Si da derecho a varios contribuyentes, se reparte a partes iguales.",
          en: "For each parent or grandparent over 65 or with a disability of 33% or more for whom you can apply the allowance for ascendants. If several taxpayers have the right, it is split equally.",
        },
        amount: { kind: "fixed", amountMinor: 51_550 },
        page: "cuidado-ascendientes",
      },
      {
        id: "md.rent",
        category: "housing",
        title: { es: "Por arrendamiento de la vivienda habitual", en: "Rent of your home" },
        who: {
          es: "Tener menos de 40 años y ser quien firma el contrato de tu residencia permanente. Necesitas el resguardo del depósito de la fianza en la Agencia de Vivienda Social. La base de la unidad familiar no puede pasar de 61.860 €.",
          en: "Being under 40 and the tenant who signed the contract of your permanent home. You need the receipt of the deposit lodged with the Agencia de Vivienda Social. The family unit's base cannot exceed 61,860 €.",
        },
        amount: {
          kind: "percent",
          percent: mdRent.percent,
          of: { es: "lo pagado por el alquiler", en: "the rent paid" },
          fact: "home-rent",
          maxMinor: mdRent.maxMinor,
          minRentSharePercent: mdRent.minRentSharePercent,
        },
        maxAge: mdRent.maxAge,
        ageIsOnlyRoute: true,
        baseLimitMinor: mdRent.baseLimitMinor,
        page: "arrendamiento-vivienda-habitual",
      },
      {
        id: "md.landlord-costs",
        category: "housing",
        title: { es: "Por gastos derivados del arrendamiento de viviendas", en: "Costs of letting homes" },
        who: {
          es: "Para quien alquila una vivienda a otra persona: reparación y conservación, formalización de contratos, seguros de daños e impagos y certificados de eficiencia energética. Necesitas el resguardo del depósito de la fianza.",
          en: "For the landlord of a home: repairs and upkeep, drawing up contracts, damage and non-payment insurance and energy certificates. You need the receipt of the deposit.",
        },
        amount: { kind: "percent", percent: 10, of: { es: "esos gastos del año", en: "those costs of the year" }, maxMinor: 15_465 },
        page: "gastos-derivados-arrendamiento-viviendas",
      },
      {
        id: "md.empty-homes",
        category: "housing",
        title: { es: "Por arrendamiento de viviendas vacías", en: "Letting empty homes" },
        who: {
          es: "Por cada vivienda que alquilas el año en que firmas el contrato, si llevaba vacía al menos un año, el contrato dura tres años o más y el inquilino no es tu cónyuge ni pariente hasta el tercer grado. Con cinco viviendas como máximo.",
          en: "For each home you let in the year the contract is signed, if it had been empty for at least a year, the contract lasts three years or more and the tenant is not your spouse or a relative up to the third degree. With five homes at most.",
        },
        amount: { kind: "fixed", amountMinor: 100_000 },
        page: "arrendamiento-viviendas-vacias",
      },
      {
        id: "md.donations",
        category: "donations",
        title: { es: "Por donativos a fundaciones y clubes deportivos", en: "Gifts to foundations and sports clubs" },
        who: {
          es: "Fundaciones inscritas en el Registro de Fundaciones de la Comunidad de Madrid, con fines culturales, asistenciales, educativos o sanitarios, y clubes deportivos elementales y básicos inscritos en su registro. Lo donado que cuenta no pasa del 10 % de tu base liquidable.",
          en: "Foundations on the Comunidad de Madrid's register, with cultural, welfare, educational or health purposes, and basic sports clubs on its register. The gifts that count stop at 10% of your taxable base.",
        },
        amount: { kind: "percent", percent: 15, of: { es: "lo donado", en: "the gifts" } },
        page: "donativos-fundaciones-clubes-deportivos",
      },
      {
        id: "md.mortgage-rate-rise",
        category: "housing",
        title: {
          es: "Por el incremento de los costes de la financiación ajena para la inversión en vivienda habitual derivado del alza de los tipos de interés",
          en: "Higher mortgage costs on your home after the rise in interest rates",
        },
        who: {
          es: `Hipoteca a tipo variable de tu vivienda habitual, firmada antes del año, por una vivienda de 390.000 € o menos. El exceso se mide frente al euríbor de diciembre de 2022. ${familyUnitLimit.es}`,
          en: `A variable-rate mortgage on your home, signed before the year, for a home of 390,000 € or less. The excess is measured against the Euribor of December 2022. ${familyUnitLimit.en}`,
        },
        amount: {
          kind: "percent",
          percent: 25,
          of: { es: "los intereses pagados de más por la subida de tipos", en: "the extra interest paid because of the rise in rates" },
          maxMinor: 30_000,
        },
        page: "incremento-costes-financiacion-ajena___",
      },
      {
        id: "md.move-depopulation",
        category: "housing",
        title: {
          es: "Por cambio de residencia a un municipio en riesgo de despoblación",
          en: "Moving to a municipality at risk of depopulation",
        },
        who: {
          es: `El año del traslado y el siguiente, si tienes menos de 35 años al trasladarte a un municipio de menos de 2.500 habitantes, compras o alquilas allí y te quedas ese año y los tres siguientes. ${familyUnitLimit.es}`,
          en: `The year you move and the next, if you are under 35 when you move to a municipality of fewer than 2,500 people, buy or rent there and stay that year and the three after it. ${familyUnitLimit.en}`,
        },
        amount: { kind: "fixed", amountMinor: 100_000 },
        page: "cambio-residencia-municipio-riesgo-despoblacion",
      },
      {
        id: "md.home-depopulation",
        category: "housing",
        title: {
          es: "Por adquisición de vivienda habitual en municipios en riesgo de despoblación",
          en: "Buying your home in a municipality at risk of depopulation",
        },
        who: {
          es: `Compras desde el 1 de enero de 2024 en un municipio de menos de 2.500 habitantes, con menos de 35 años el año de la compra. Se reparte en diez años, a partes iguales. Resides allí el año de la compra y los tres siguientes. ${familyUnitLimit.es}`,
          en: `Purchases from 1 January 2024 in a municipality of fewer than 2,500 people, being under 35 in the year of purchase. Spread over ten years in equal parts. You live there the year of purchase and the three after it. ${familyUnitLimit.en}`,
        },
        amount: { kind: "percent", percent: 10, of: { es: "el precio de compra, con sus gastos e impuestos", en: "the purchase price, with its costs and taxes" }, maxMinor: 154_650 },
        page: "adquisicion-vivienda-habitual-municipios-riesgo-despoblacion",
      },
      {
        id: "md.education",
        category: "education",
        title: { es: "Por gastos educativos", en: "Education costs" },
        who: {
          es: `Por cada hijo que da derecho al mínimo por descendientes. También el 15 % de la enseñanza de idiomas y el 5 % del vestuario escolar obligatorio. Hasta 927,90 € por hijo con escolaridad (1.031 € en el primer ciclo de Educación Infantil) y 412,40 € si solo hay idiomas o vestuario. Las becas restan. ${familyUnitLimit.es}`,
          en: `For each child who gives the right to the allowance for descendants. Also 15% of language teaching and 5% of compulsory school clothing. Up to 927.90 € per child with schooling (1,031 € in the first cycle of early-years education) and 412.40 € with languages or clothing only. Grants are taken off. ${familyUnitLimit.en}`,
        },
        amount: { kind: "percent", percent: 15, of: { es: "los gastos de escolaridad", en: "schooling costs" }, maxMinor: 92_790 },
        page: "gastos-educativos",
      },
      {
        id: "md.home-help",
        category: "family",
        title: {
          es: "Por cuidado de hijos menores de 3 años, mayores dependientes y personas con discapacidad",
          en: "Care of children under 3, dependent elderly people and people with a disability",
        },
        who: {
          es: `Tener contratada como empleador a una persona del Sistema Especial de Empleados de Hogar, al menos 40 horas al mes, con un hijo menor de 3 años o un familiar dependiente o con discapacidad. 40 % y hasta 618,60 € en familia numerosa. ${familyUnitLimit.es}`,
          en: `Employing a person under the special scheme for household employees, at least 40 hours a month, with a child under 3 or a dependent or disabled relative. 40% and up to 618.60 € for a large family. ${familyUnitLimit.en}`,
        },
        amount: { kind: "percent", percent: 25, of: { es: "las cotizaciones que pagas por esa persona", en: "the contributions you pay for that person" }, maxMinor: 46_395 },
        page: "cuidado-hijos-menores-mayores-discapacitados",
      },
      {
        id: "md.mortgage-interest-young",
        category: "housing",
        title: {
          es: "Por el pago de intereses de préstamos para la adquisición de vivienda por jóvenes menores de treinta años",
          en: "Mortgage interest on a home bought by people under thirty",
        },
        who: {
          es: "Tener menos de 30 años y una hipoteca por tu vivienda habitual. Solo cuentan los intereses hasta el mes anterior a cumplir 30. No se suma a la deducción por la subida de tipos.",
          en: "Being under 30 with a mortgage on your home. Only the interest up to the month before you turn 30 counts. It cannot be added to the credit for the rise in rates.",
        },
        amount: { kind: "percent", percent: 25, of: { es: "los intereses pagados en el año", en: "the interest paid in the year" }, maxMinor: 103_100 },
        maxAge: 29,
        ageIsOnlyRoute: true,
        page: "pago-intereses-prestamos-adquisicion-vivienda-jovenes",
      },
      {
        id: "md.study-loan-interest",
        category: "education",
        title: {
          es: "Por el pago de intereses de préstamos a estudios de Grado, Máster y Doctorado",
          en: "Interest on loans for bachelor's, master's and doctoral studies",
        },
        who: {
          es: "Préstamos de una entidad de crédito para estudios de grado, máster universitario o doctorado, tuyos, de tu cónyuge o de un descendiente. El contrato indica el destino del dinero.",
          en: "Loans from a credit institution for bachelor's, university master's or doctoral studies, yours, your spouse's or a descendant's. The contract states what the money is for.",
        },
        amount: { kind: "full", of: { es: "los intereses pagados en el año", en: "the interest paid in the year" } },
        page: "pago-intereses-prestamos-estudios",
      },
      {
        id: "md.home-after-birth",
        category: "housing",
        title: {
          es: "Por adquisición de vivienda habitual por nacimiento o adopción de hijos",
          en: "Buying a home after the birth or adoption of a child",
        },
        who: {
          es: "Compras desde el 1 de enero de 2023, en los tres años siguientes al nacimiento o la adopción, de una vivienda que habitas en doce meses. Se reparte en diez años. La base no puede pasar de 30.930 € por miembro de la unidad familiar el año de la compra.",
          en: "Purchases from 1 January 2023, within three years of the birth or adoption, of a home you move into within twelve months. Spread over ten years. The base cannot exceed 30,930 € per member of the family unit in the year of purchase.",
        },
        amount: { kind: "percent", percent: 10, of: { es: "el precio de compra", en: "the purchase price" }, maxMinor: 154_650 },
        page: "adquisicion-vivienda-habitual-nacimiento-adopcion-hijos",
      },
      {
        id: "md.large-family",
        category: "family",
        title: {
          es: "Por la obtención de la condición de familia numerosa de categoría general o especial",
          en: "Becoming a large family, general or special category",
        },
        who: {
          es: `El año en que el título de familia numerosa surte efectos y los dos siguientes, para títulos reconocidos desde el 1 de enero de 2023. Hasta 6.186 € en categoría general y 12.372 € en especial, en declaración individual. ${familyUnitLimit.es}`,
          en: `The year the large-family title takes effect and the two after it, for titles granted from 1 January 2023. Up to 6,186 € in the general category and 12,372 € in the special one, on a single return. ${familyUnitLimit.en}`,
        },
        amount: {
          kind: "formula",
          text: {
            es: "50 % de tu cuota íntegra autonómica en categoría general y 100 % en categoría especial",
            en: "50% of the community's tax in the general category and 100% in the special one",
          },
        },
        page: "obtencion-condicion-familia-numerosa",
      },
      {
        id: "md.two-children-low-income",
        category: "family",
        title: {
          es: "Para familias con dos o más descendientes e ingresos reducidos",
          en: "Families with two or more children and low income",
        },
        who: {
          es: "Dos o más descendientes que dan derecho al mínimo por descendientes. La suma de tus bases, las de quien comparte ese mínimo y las de los propios descendientes no puede pasar de 24.744 €.",
          en: "Two or more children who give the right to the allowance for descendants. Your bases, those of whoever shares that allowance and the children's own cannot exceed 24,744 € together.",
        },
        amount: {
          kind: "formula",
          text: {
            es: "10 % de tu cuota íntegra autonómica, una vez restadas las demás deducciones",
            en: "10% of the community's tax, once the other credits are taken off",
          },
        },
        page: "familias-dos-descendientes-ingresos-reducidos",
      },
      {
        id: "md.new-companies",
        category: "investment",
        title: {
          es: "Por inversión en la adquisición de acciones y participaciones sociales de nuevas entidades o de reciente creación",
          en: "Investment in shares of new or recently created companies",
        },
        who: {
          es: "Sociedad con domicilio y actividad en Madrid. Tu participación con la de tu familia no pasa del 40 % y se mantiene tres años. 50 % y hasta 12.372 € en sociedades laborales, cooperativas y sociedades nacidas de universidades o centros de investigación.",
          en: "A company based and active in Madrid. Your stake with your family's stays at 40% or under and is kept three years. 50% and up to 12,372 € for worker-owned companies, cooperatives and companies that come from universities or research centres.",
        },
        amount: { kind: "percent", percent: 40, of: { es: "lo invertido en el año", en: "the amount invested in the year" }, maxMinor: 927_900 },
        page: "inversion-adquisicion-acciones-participaciones-sociales",
      },
      {
        id: "md.young-self-employment",
        category: "other",
        title: { es: "Para el fomento del autoempleo de jóvenes menores de 35 años", en: "Self-employment of people under 35" },
        who: {
          es: "El año de tu alta en el censo de empresarios y profesionales, si es tu primera alta, tienes menos de 35 años, trabajas sobre todo en la Comunidad de Madrid y sigues de alta al menos un año.",
          en: "The year you register in the census of businesses and professionals, if it is your first registration, you are under 35, you work mainly in the Comunidad de Madrid and you stay registered at least a year.",
        },
        amount: { kind: "fixed", amountMinor: mdSelfEmploymentMinor, fact: "new-registration" },
        maxAge: 34,
        ageIsOnlyRoute: true,
        page: "fomento-autoempleo-jovenes-menores-35-anos",
      },
      {
        id: "md.growth-market",
        category: "investment",
        title: {
          es: "Por inversiones realizadas en entidades cotizadas en el mercado alternativo bursátil",
          en: "Investment in companies listed on the alternative stock market",
        },
        who: {
          es: "Ampliaciones de capital u ofertas públicas en el segmento de empresas en expansión. Mantienes las acciones dos años con un 10 % del capital como máximo, y la sociedad sigue domiciliada en Madrid.",
          en: "Capital increases or public offerings in the segment for growing companies. You keep the shares two years with 10% of the capital at most, and the company stays based in Madrid.",
        },
        amount: { kind: "percent", percent: 20, of: { es: "lo invertido", en: "the amount invested" }, maxMinor: 1_031_000 },
        page: "inversiones-realizadas-entidades-cotizadas",
      },
      {
        id: "md.newcomers",
        category: "investment",
        title: {
          es: "Por inversiones de nuevos contribuyentes procedentes del extranjero",
          en: "Investments by new taxpayers arriving from abroad",
        },
        who: {
          es: "No haber residido en España en los cinco años anteriores al traslado y tributar en Madrid desde 2024. La inversión se mantiene seis años. En sociedades no cotizadas, tu participación no pasa del 40 % y no tienes funciones ejecutivas ni relación laboral.",
          en: "Not having lived in Spain in the five years before the move and paying tax in Madrid from 2024. The investment is kept six years. In unlisted companies your stake stays at 40% or under and you hold no executive role or job there.",
        },
        amount: {
          kind: "percent",
          percent: 20,
          of: { es: "el valor de compra de acciones, participaciones y otros valores", en: "the purchase value of shares and other securities" },
        },
        page: "inversiones-nuevos-contribuyentes-procedentes-extranjero",
      },
    ],
  },
  sources: [
    {
      title: "Manual práctico de Renta 2025. Parte 2. Deducciones autonómicas: Comunidad de Madrid",
      publisher: "Agencia Tributaria",
      url: `${folderUrl}.html`,
      consultedOn,
    },
  ],
  assumptions: regionalCreditsAssumptions,
  status: "reviewed",
  pendingLegalBasis: regionalCreditsPending,
};
