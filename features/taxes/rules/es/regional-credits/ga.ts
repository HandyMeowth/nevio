import type { RegionalCreditsValue } from "@/features/taxes/regional-credits";
import type { TaxRule } from "@/features/taxes/rules/types";
import { regionalCreditsAssumptions, regionalCreditsPending, regionalCreditsSubject } from "@/features/taxes/rules/es/regional-credits/shared";

const consultedOn = "2026-12-10";
const folderUrl =
  "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-galicia";

/** Read by the savings screen too, so its card and this list cannot drift apart. */
export const gaRent = { percent: 10, maxMinor: 30_000, maxAge: 35, baseLimitMinor: 2_200_000 } as const;

/** Galicia: the twenty-five credits of the 2025 manual, in its order. */
export const regionalCreditsGa2026: TaxRule<RegionalCreditsValue> = {
  id: "es.irpf.regional-credits.ga.2026",
  jurisdiction: "ES",
  subject: regionalCreditsSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    community: "GA",
    manualYear: 2025,
    folderUrl,
    credits: [
      {
        id: "ga.birth",
        category: "family",
        title: { es: "Por nacimiento o adopción de hijos", en: "Birth or adoption of children" },
        who: {
          es: "El año del nacimiento o la adopción y los dos siguientes, si el hijo convive contigo a 31 de diciembre. Con una base menos mínimos de hasta 22.000 €: 360 € por el primer hijo, 1.200 € por el segundo y 2.400 € por el tercero o siguientes; por encima, 300 € por hijo. Un 20 % más en municipios de menos de 5.000 habitantes y el doble si el hijo tiene una discapacidad del 33 % o más. Si convive con los dos progenitores, cada uno aplica la mitad.",
          en: "The year of the birth or adoption and the two after it, if the child lives with you on 31 December. With a base less allowances of up to 22,000 €: 360 € for the first child, 1,200 € for the second and 2,400 € for the third or later; above that, 300 € per child. 20% more in municipalities of fewer than 5,000 people and double if the child has a disability of 33% or more. If the child lives with both parents, each takes half.",
        },
        amount: {"kind": "fixed", "amountMinor": 36000, "per": "newborn"},
        shared: true,
        page: "nacimiento-adopcion-hijos",
      },
      {
        id: "ga.two-children",
        category: "family",
        title: { es: "Para familias con dos hijos e hijas", en: "Families with two children" },
        who: {
          es: "Dos hijos que dan derecho al mínimo por descendientes. 500 € si tú o uno de ellos tenéis una discapacidad del 65 % o más. Entre varios contribuyentes se reparte a partes iguales. No se suma a la de familia numerosa.",
          en: "Two children who give the right to the allowance for descendants. 500 € if you or one of them has a disability of 65% or more. Several taxpayers split it equally. It cannot be added to the large-family credit.",
        },
        amount: {"kind": "fixed", "amountMinor": 25000},
        page: "familias-dos-hijos-hijas",
      },
      {
        id: "ga.large-family",
        category: "family",
        title: { es: "Por familia numerosa", en: "Large families" },
        who: {
          es: "Tener el título de familia numerosa a 31 de diciembre. 400 € en categoría especial y 250 € más por cada hijo a partir del tercero. El doble si tú o un descendiente tenéis una discapacidad del 65 % o más. No se suma a la de familias con dos hijos.",
          en: "Holding the large-family title on 31 December. 400 € in the special category and 250 € more for each child from the third. Double if you or a child has a disability of 65% or more. It cannot be added to the credit for families with two children.",
        },
        amount: {"kind": "fixed", "amountMinor": 25000},
        page: "familia-numerosa",
      },
      {
        id: "ga.foster-children",
        category: "family",
        title: { es: "Por acogimiento de menores", en: "Foster care of children" },
        who: {
          es: "Por cada menor en acogimiento formalizado por el órgano de menores de la Xunta. No se aplica si la adopción llega en el mismo año. En pareja se reparte a partes iguales.",
          en: "For each child in foster care arranged by the Xunta's child-protection body. It does not apply if adoption follows in the same year. A couple splits it equally.",
        },
        amount: {"kind": "fixed", "amountMinor": 30000},
        page: "acogimiento-menores",
      },
      {
        id: "ga.childcare",
        category: "family",
        title: { es: "Por cuidado de hijos menores", en: "Care of young children" },
        who: {
          es: "Hijos de 3 años o menos a 31 de diciembre, cuando los dos progenitores trabajáis y estáis de alta en la Seguridad Social. 600 € con dos o más hijos de esa edad. Si pagas a una persona empleada de hogar, tiene que estar de alta.",
          en: "Children aged 3 or under on 31 December, when both parents work and are registered with Social Security. 600 € with two or more children of that age. If you pay a household worker, they have to be registered.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "lo pagado por su cuidado", "en": "what you paid for their care"}, "maxMinor": 40000},
        netBaseLimitMinor: 2200000,
        page: "cuidado-hijos-menores",
      },
      {
        id: "ga.disability-65",
        category: "other",
        title: { es: "Por contribuyentes con discapacidad, de edad igual o superior a 65 años, que precisen ayuda de terceras personas", en: "Taxpayers aged 65 or over with a disability who need another person's help" },
        who: {
          es: "Tener 65 años o más, una discapacidad del 65 % o más o una dependencia severa, y necesitar ayuda de otra persona, sin usar residencias públicas o concertadas de Galicia. Con un límite de renta de 22.000 € en individual.",
          en: "Being 65 or over, with a disability of 65% or more or severe dependency, and needing another person's help, without using public or publicly funded care homes in Galicia. With an income limit of 22,000 € on a single return.",
        },
        amount: {"kind": "percent", "percent": 10, "of": {"es": "lo pagado a esas personas", "en": "what you paid those helpers"}, "maxMinor": 60000},
        page: "contribuyentes-discapacidad-edad-igual-superior-anos",
      },
      {
        id: "ga.rent",
        category: "housing",
        title: { es: "Por alquiler de la vivienda habitual", en: "Rent of your home" },
        who: {
          es: "Tener 35 años o menos, con un contrato posterior al 1 de enero de 2003 y la fianza depositada en el Instituto Galego da Vivenda e Solo. 20 % y hasta 600 € con dos o más hijos menores; el doble con una discapacidad del 33 % o más. Entre dos contribuyentes se reparte a partes iguales.",
          en: "Being 35 or under, with a contract later than 1 January 2003 and the deposit lodged with the Instituto Galego da Vivenda e Solo. 20% and up to 600 € with two or more children under 18; double with a disability of 33% or more. Two taxpayers split it equally.",
        },
        amount: {"kind": "percent", "percent": gaRent.percent, "of": {"es": "lo pagado por el alquiler", "en": "the rent paid"}, "fact": "home-rent", "maxMinor": gaRent.maxMinor},
        maxAge: gaRent.maxAge,
        ageIsOnlyRoute: true,
        baseLimitMinor: gaRent.baseLimitMinor,
        page: "alquiler-vivienda-habitual",
      },
      {
        id: "ga.internet",
        category: "other",
        title: { es: "Por gastos dirigidos al uso de nuevas tecnologías en los hogares gallegos", en: "Getting high-speed internet at home" },
        who: {
          es: "Cuotas de alta y mensuales de una línea de alta velocidad contratada este año, solo para el hogar y sin uso en tu actividad. No vale un cambio de compañía. 50 € por cónyuge en gananciales.",
          en: "Sign-up and monthly fees of a high-speed line contracted this year, for the home only and not used in your activity. Switching provider does not count. 50 € per spouse under joint property.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "esas cuotas", "en": "those fees"}, "maxMinor": 10000},
        page: "gastos-dirigidos-uso-nuevas-tecnologias-gallegos",
      },
      {
        id: "ga.new-companies",
        category: "investment",
        title: { es: "Por inversión en la adquisición de acciones o participaciones sociales en entidades nuevas o de reciente creación", en: "Investment in shares of new or recently created companies" },
        who: {
          es: "Sociedad con domicilio fiscal y empleo en Galicia. Tu participación con la de tu familia está entre el 1 % y el 40 % y se mantiene tres años. 45 % y hasta 9.000 € en empresas innovadoras, de base tecnológica o participadas por universidades.",
          en: "A company with its tax domicile and staff in Galicia. Your stake with your family's is between 1% and 40% and is kept three years. 45% and up to 9,000 € for innovative, technology-based or university-backed companies.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "lo invertido en el año", "en": "the amount invested in the year"}, "maxMinor": 600000},
        page: "inversion-adquisicion-acciones-participaciones-sociales",
      },
      {
        id: "ga.new-companies-financing",
        category: "investment",
        title: { es: "Por inversión en la adquisición de acciones o participaciones sociales en entidades nuevas o de reciente creación y su financiación", en: "Investing in and financing new or recently created companies" },
        who: {
          es: "Además del capital, cuentan los préstamos y las garantías personales a la sociedad. Tu participación con la de tu familia está entre el 1 % y el 40 % y se mantiene tres años. 45 % y hasta 35.000 € en pymes innovadoras o participadas por universidades.",
          en: "Besides capital, loans and personal guarantees to the company count. Your stake with your family's is between 1% and 40% and is kept three years. 45% and up to 35,000 € for innovative SMEs or university-backed firms.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "lo invertido, prestado o garantizado", "en": "the amount invested, lent or guaranteed"}, "maxMinor": 2000000},
        page: "inversion-adquisicion-acciones-participaciones",
      },
      {
        id: "ga.growth-market",
        category: "investment",
        title: { es: "Por inversión en acciones de entidades que cotizan en el segmento de empresas en expansión del mercado alternativo bolsista", en: "Investment in companies listed on the growth segment of the alternative stock market" },
        who: {
          es: "Sociedad con domicilio social y fiscal en Galicia. Tu participación no pasa del 10 % y mantienes las acciones tres años. El importe se reparte a partes iguales entre el año de la inversión y los tres siguientes.",
          en: "A company with its registered office and tax domicile in Galicia. Your stake stays at 10% or under and you keep the shares three years. The amount is spread equally over the year of the investment and the three after it.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo invertido", "en": "the amount invested"}, "maxMinor": 400000},
        page: "inversion-acciones-entidades-que-cotizan-segmento",
      },
      {
        id: "ga.donations-research",
        category: "donations",
        title: { es: "Por donaciones con finalidad en investigación y desarrollo científico e innovación tecnológica", en: "Gifts for scientific research and technological innovation" },
        who: {
          es: "Donativos en dinero a centros de investigación adscritos a universidades gallegas o promovidos por la Xunta, o a entidades sin ánimo de lucro de la Ley 49/2002 dedicadas a la investigación.",
          en: "Money gifts to research centres attached to Galician universities or promoted by the Xunta, or to non-profit bodies under Ley 49/2002 devoted to research.",
        },
        amount: {"kind": "percent", "percent": 25, "of": {"es": "lo donado", "en": "the gifts"}, "quotaLimitPercent": 10},
        page: "donaciones-finalidad-investigacion-desarrollo-cientifico",
      },
      {
        id: "ga.renewable-heating",
        category: "housing",
        title: { es: "Por inversión en instalaciones de climatización y/o agua caliente sanitaria que empleen energías renovables en la vivienda habitual y destinadas exclusivamente al autoconsumo", en: "Renewable heating and hot water in your home" },
        who: {
          es: "Instalación en tu vivienda habitual, registrada por el instalador en la oficina virtual de industria de la Xunta, pagada por un medio que deja rastro. El código de la instalación va en la declaración.",
          en: "An installation in your home, registered by the installer in the Xunta's online industry office, paid by a traceable means. The installation code goes on the return.",
        },
        amount: {"kind": "percent", "percent": 5, "of": {"es": "lo pagado en el año", "en": "what you paid in the year"}, "maxMinor": 28000},
        page: "inversion-instalaciones-climatizacion-y_o-agua-sanitaria",
      },
      {
        id: "ga.historic-centres",
        category: "housing",
        title: { es: "Por rehabilitación de bienes inmuebles situados en centros históricos", en: "Renovating property in a historic centre" },
        who: {
          es: "Obras con permiso en un inmueble tuyo situado en un centro histórico, que consolidan estructura, fachada o cubierta y cuestan más del 25 % del precio de compra o del valor de mercado sin el suelo.",
          en: "Permitted works on a property of yours in a historic centre, that consolidate the structure, façade or roof and cost more than 25% of the purchase price or of the market value without the land.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo invertido en la rehabilitación", "en": "the amount spent on the renovation"}, "maxMinor": 900000},
        page: "rehabilitacion-bienes-inmuebles-situados-centros-historicos",
      },
      {
        id: "ga.farming-companies",
        category: "investment",
        title: { es: "Por inversión en empresas que desarrollen actividades agrarias", en: "Investment in farming companies" },
        who: {
          es: "Capital, reservas, préstamos o cuentas en participación en entidades agrarias gallegas, en escritura pública y durante cinco años, sin funciones ejecutivas ni relación laboral con la entidad.",
          en: "Capital, reserves, loans or participation accounts in Galician farming bodies, by public deed and for five years, with no executive role or job in the body.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "lo invertido", "en": "the amount invested"}, "maxMinor": 2000000},
        page: "inversion-empresas-que-desarrollen-actividades-agrarias",
      },
      {
        id: "ga.wildfire-aid",
        category: "other",
        title: { es: "Por las subvenciones y/o ayudas obtenidas como consecuencia de los daños causados por los incendios forestales que provocaron la activación del PEIFOGA en Situación 2 ocurridos en Galicia en 2025", en: "Aid received for the damage of the 2025 wildfires in Galicia" },
        who: {
          es: "Haber incluido en tu base imponible general una ayuda de la Xunta por los incendios forestales de 2025.",
          en: "Having included in your general taxable base an aid from the Xunta for the wildfires of 2025.",
        },
        amount: {"kind": "formula", "text": {"es": "El tipo medio de gravamen aplicado al importe de la ayuda", "en": "The average tax rate applied to the amount of the aid"}},
        page: "subvenciones-ayudas-obtenidas-x-danos-forestales",
      },
      {
        id: "ga.energy-works",
        category: "housing",
        title: { es: "Por obras de mejora de eficiencia energética en edificios de viviendas o en viviendas unifamiliares", en: "Energy-efficiency works on homes" },
        who: {
          es: "Obras de propietarios que suben una letra la calificación energética, pagadas por banco o con tarjeta, con el certificado inscrito antes del plazo. Además, el coste del certificado y sus tasas, hasta 150 €.",
          en: "Works by owners that raise the energy rating by one letter, paid through a bank or by card, with the certificate registered before the deadline. Also the cost of the certificate and its fees, up to 150 €.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo invertido en las obras", "en": "the cost of the works"}, "basisMaxMinor": 900000},
        page: "obras-mejora-eficiencia-energetica-edificios-viviendas",
      },
      {
        id: "ga.athletes-aid",
        category: "other",
        title: { es: "Por las ayudas y subvenciones recibidas por los deportistas de alto nivel de Galicia", en: "Aid received by Galicia's high-level athletes" },
        who: {
          es: "Ser deportista de alto nivel reconocido y recibir una ayuda de la Xunta por una actividad deportiva que no te da rendimientos económicos.",
          en: "Being a recognised high-level athlete and receiving an aid from the Xunta for a sporting activity that brings you no income.",
        },
        amount: {"kind": "formula", "text": {"es": "El tipo medio de gravamen aplicado al importe de la ayuda", "en": "The average tax rate applied to the amount of the aid"}},
        page: "ayudas-subvenciones-recibidas-deportistas-alto-nivel",
      },
      {
        id: "ga.model-villages",
        category: "housing",
        title: { es: "Por adquisición y rehabilitación de viviendas en los proyectos de aldeas modelo", en: "Buying or renovating a home in a model-village project" },
        who: {
          es: "Viviendas en terrenos de un proyecto de aldea modelo, compradas o con obras iniciadas desde el 1 de enero de 2021, que usas como residencia. La base máxima baja a 4.500 € si no es tu vivienda habitual.",
          en: "Homes on land in a model-village project, bought or with works begun from 1 January 2021, that you use as a residence. The base that counts falls to 4,500 € if it is not your main home.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo pagado en el año", "en": "what you paid in the year"}, "basisMaxMinor": 900000},
        page: "adquisicion-rehabilitacion-viviendas-proyectos-aldeas-modelo",
      },
      {
        id: "ga.public-interest-projects",
        category: "investment",
        title: { es: "Por inversión en la adquisición de acciones o participaciones sociales en entidades que realicen determinados proyectos declarados de especial interés público, social o económico", en: "Investment in companies carrying out projects of special public interest" },
        who: {
          es: "Sociedades cuyo único objeto es ejecutar un proyecto declarado de especial interés público, social o económico. La base máxima es por cada entidad. No se suma a otras deducciones gallegas por la misma inversión.",
          en: "Companies whose sole purpose is to carry out a project declared of special public, social or economic interest. The base that counts is per company. It cannot be added to other Galician credits for the same investment.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "lo invertido en el año", "en": "the amount invested in the year"}, "basisMaxMinor": 1000000},
        page: "inversion-adquisicion-acciones-participaciones-sociales-interes",
      },
      {
        id: "ga.empty-home-works",
        category: "housing",
        title: { es: "Por gastos derivados de la adecuación de un inmueble vacío con destino al arrendamiento como vivienda", en: "Preparing an empty property to let as a home" },
        who: {
          es: "Vivienda en Galicia vacía un año antes de las obras, alquilada en seis meses con un contrato de tres años a alguien que no es familiar hasta el tercer grado. Hasta 3.000 € al año y tres viviendas como máximo.",
          en: "A home in Galicia empty for a year before the works, let within six months on a three-year contract to someone who is not a relative up to the third degree. Up to 3,000 € a year and three homes at most.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "los gastos de reparación y adecuación", "en": "the repair and fitting-out costs"}, "basisMaxMinor": 900000},
        page: "gastos-derivados-adecuacion-inmueble-vacio-vivienda",
      },
      {
        id: "ga.empty-homes",
        category: "housing",
        title: { es: "Por el arrendamiento de viviendas vacías", en: "Letting empty homes" },
        who: {
          es: "Por cada vivienda en Galicia que llevaba vacía al menos un año, alquilada tres años o más por 700 € al mes como máximo a alguien que no es tu cónyuge ni pariente hasta el tercer grado. Tres viviendas como máximo.",
          en: "For each home in Galicia that had been empty for at least a year, let for three years or more at 700 € a month at most to someone who is not your spouse or a relative up to the third degree. Three homes at most.",
        },
        amount: {"kind": "fixed", "amountMinor": 50000},
        page: "arrendamiento-viviendas-vacias",
      },
      {
        id: "ga.als-aid",
        category: "other",
        title: { es: "Por las ayudas y subvenciones recibidas por personas con diagnóstico de esclerosis lateral amiotrófica o con sus fenotipos", en: "Aid received by people diagnosed with ALS" },
        who: {
          es: "Haber incluido en tu base imponible general una ayuda pública destinada a personas con ese diagnóstico.",
          en: "Having included in your general taxable base a public aid for people with that diagnosis.",
        },
        amount: {"kind": "formula", "text": {"es": "El tipo medio de gravamen aplicado al importe de la ayuda", "en": "The average tax rate applied to the amount of the aid"}},
        page: "ayudas-subvenciones-recibidas-personas-diagnostico-ela",
      },
      {
        id: "ga.school-books",
        category: "education",
        title: { es: "Por la adquisición de libros de texto y material escolar", en: "Textbooks and school supplies" },
        who: {
          es: "Hasta 105 € por cada descendiente en Educación Primaria, ESO o educación especial en un centro sostenido con fondos públicos, con una renta por persona de la familia de 30.000 € o menos. No se suma a una ayuda pública para lo mismo.",
          en: "Up to 105 € for each child in primary, compulsory secondary or special education at a publicly funded school, with a household income per person of 30,000 € or less. It cannot be added to public aid for the same thing.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo pagado por libros y material", "en": "the cost of books and supplies"}, "maxMinor": 10500},
        page: "adquisicion-libros-texto-material-escolar",
      },
      {
        id: "ga.thalidomide-aid",
        category: "other",
        title: { es: "Por las ayudas recibidas por las personas afectadas por la talidomida en España durante el período 1950-1985", en: "Aid received by people affected by thalidomide in Spain, 1950-1985" },
        who: {
          es: "Haber incluido en tu base imponible general la ayuda destinada a las personas afectadas por la talidomida.",
          en: "Having included in your general taxable base the aid for people affected by thalidomide.",
        },
        amount: {"kind": "formula", "text": {"es": "El tipo medio de gravamen aplicado al importe de la ayuda", "en": "The average tax rate applied to the amount of the aid"}},
        page: "ayudas-recibidas-personas-afectadas-talidomida-1985",
      },
    ],
  },
  sources: [
    {
      title: "Manual práctico de Renta 2025. Parte 2. Deducciones autonómicas: Comunidad Autónoma de Galicia",
      publisher: "Agencia Tributaria",
      url: `${folderUrl}.html`,
      consultedOn,
    },
  ],
  assumptions: regionalCreditsAssumptions,
  status: "reviewed",
  pendingLegalBasis: regionalCreditsPending,
};
