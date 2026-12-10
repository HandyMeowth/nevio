import type { RegionalCreditsValue } from "@/features/taxes/regional-credits";
import type { TaxRule } from "@/features/taxes/rules/types";
import { regionalCreditsAssumptions, regionalCreditsPending, regionalCreditsSubject } from "@/features/taxes/rules/es/regional-credits/shared";

const consultedOn = "2026-12-10";
const folderUrl =
  "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-region-murcia";

/**
 * Región de Murcia: the twenty-eight credits of the 2025 manual, in its order. Each credit has its own income
 * limit, on the general base plus the savings base of a single return unless its text says otherwise.
 * A limit the page states as "under" an amount is kept one cent below it.
 */
export const regionalCreditsMc2026: TaxRule<RegionalCreditsValue> = {
  id: "es.irpf.regional-credits.mc.2026",
  jurisdiction: "ES",
  subject: regionalCreditsSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    community: "MC",
    manualYear: 2025,
    folderUrl,
    credits: [
      {
        id: "mc.home-young",
        category: "housing",
        title: { es: "Por inversión en vivienda habitual por jóvenes de edad igual o inferior a 40 años", en: "Buying a home at 40 or under" },
        who: {
          es: "Tener 40 años o menos y comprar o ampliar una vivienda de nueva construcción como residencia habitual en la Región de Murcia. Con una base del ahorro de 1.800 € como máximo.",
          en: "Being 40 or under and buying or extending a newly built home as your main residence in the Región de Murcia. With a savings base of 1,800 € at most.",
        },
        amount: {"kind": "percent", "percent": 5, "of": {"es": "lo pagado en el año", "en": "what you paid in the year"}, "maxMinor": 30000},
        maxAge: 40,
        ageIsOnlyRoute: true,
        baseLimitMinor: 3999999,
        page: "inversion-vivienda-habitual-jovenes-edad-anos",
      },
      {
        id: "mc.donations-culture",
        category: "donations",
        title: { es: "Por donativos para la protección del patrimonio cultural de la Región de Murcia o la promoción de actividades culturales, artísticas, sociales, científico-tecnológicas y medioambientales", en: "Gifts for the cultural heritage of the Región de Murcia or for cultural, social, scientific and environmental activities" },
        who: {
          es: "Donaciones de dinero a proyectos de mecenazgo de entidades sin ánimo de lucro, universidades, entidades locales o artistas.",
          en: "Money gifts to patronage projects of non-profit bodies, universities, local bodies or artists.",
        },
        amount: {"kind": "percent", "percent": 50, "of": {"es": "lo donado", "en": "the gifts"}},
        page: "donativos-proteccion-patrimonio-cultural-activ-sociales",
      },
      {
        id: "mc.donations-health-research",
        category: "donations",
        title: { es: "Por donativos para la investigación biosanitaria", en: "Gifts for biomedical research" },
        who: {
          es: "Donativos de dinero a la Comunidad Autónoma, a sus entidades públicas, a centros universitarios públicos o a entidades sin ánimo de lucro inscritas en la Región de Murcia.",
          en: "Money gifts to the regional government, its public bodies, public university centres or non-profit bodies registered in the Región de Murcia.",
        },
        amount: {"kind": "percent", "percent": 50, "of": {"es": "lo donado", "en": "the gifts"}},
        page: "donativos-investigacion-biosanitaria",
      },
      {
        id: "mc.donations-heritage-goods",
        category: "donations",
        title: { es: "Por donaciones de bienes inscritos en el Inventario del Patrimonio Cultural de la Comunidad Autónoma de la Región de Murcia", en: "Gifts of items on the cultural heritage inventory of the Región de Murcia" },
        who: {
          es: "Donar bienes inventariados a la Comunidad Autónoma, a corporaciones locales, a entidades culturales públicas, a universidades, a centros de investigación o a entidades culturales no lucrativas.",
          en: "Giving inventoried items to the regional government, local councils, public cultural bodies, universities, research centres or non-profit cultural bodies.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "el valor de los bienes donados", "en": "the value of the items given"}},
        page: "donaciones-bienes-inscritos-inventario-patrimonio-cultural",
      },
      {
        id: "mc.nursery",
        category: "family",
        title: { es: "Por gastos de guardería", en: "Nursery costs" },
        who: {
          es: "Hasta 1.000 € por cada hijo en el primer ciclo de Educación Infantil que convive contigo y da derecho al mínimo por descendientes.",
          en: "Up to 1,000 € for each child in the first cycle of early-years education who lives with you and gives the right to the allowance for descendants.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "los gastos de guardería", "en": "the nursery costs"}, "maxMinor": 100000},
        baseLimitMinor: 3000000,
        page: "gastos-guarderia",
      },
      {
        id: "mc.water-saving",
        category: "housing",
        title: { es: "Por inversiones en dispositivos domésticos de ahorro de agua", en: "Water-saving devices at home" },
        who: {
          es: "Dispositivos en tu vivienda habitual, con el reconocimiento previo de la Administración regional.",
          en: "Devices in your home, with prior recognition from the regional administration.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "lo invertido", "en": "the amount invested"}, "basisMaxMinor": 30000},
        page: "inversiones-dispositivos-domesticos-ahorro-agua",
      },
      {
        id: "mc.renewables",
        category: "housing",
        title: { es: "Por inversión en instalaciones de recursos energéticos renovables", en: "Renewable energy installations" },
        who: {
          es: "Instalación para autoconsumo en una vivienda de la Región de Murcia, con factura de un instalador habilitado y sin pagar en efectivo. 37,5 % o 25 % con bases más altas, y nada desde 60.000 € en individual.",
          en: "An installation for your own use in a home in the Región de Murcia, with an authorised installer's invoice and not paid in cash. 37.5% or 25% with higher bases, and nothing from 60,000 € on a single return.",
        },
        amount: {"kind": "percent", "percent": 50, "of": {"es": "lo invertido", "en": "the amount invested"}, "maxMinor": 700000},
        baseLimitMinor: 5999999,
        taperFromMinor: 3499999,
        page: "inversion-instalaciones-recursos-energeticos-renovables",
      },
      {
        id: "mc.new-companies",
        category: "investment",
        title: { es: "Por inversión en la adquisición de acciones o participaciones sociales en entidades nuevas o de reciente creación", en: "Investment in shares of new or recently created companies" },
        who: {
          es: "Sociedad con domicilio en la Región de Murcia, actividad económica y una persona empleada a jornada completa durante tres años. Tu participación con la de tu familia no pasa del 40 %.",
          en: "A company based in the Región de Murcia, with an economic activity and one full-time employee for three years. Your stake with your family's stays at 40% or under.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "lo invertido en el año", "en": "the amount invested in the year"}, "maxMinor": 400000},
        page: "inversion-adquisicion-acciones-participaciones-sociales",
      },
      {
        id: "mc.growth-market",
        category: "investment",
        title: { es: "Por inversión en acciones de entidades que cotizan en el segmento de empresas en expansión del mercado alternativo bursátil", en: "Investment in companies listed on the growth segment of the alternative stock market" },
        who: {
          es: "Tu participación no pasa del 10 % del capital y mantienes las acciones dos años.",
          en: "Your stake stays at 10% of the capital or under and you keep the shares two years.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "lo invertido en el año", "en": "the amount invested in the year"}, "maxMinor": 1000000},
        page: "inversion-acciones-entidades-que-cotizan-segmento___",
      },
      {
        id: "mc.school-supplies",
        category: "education",
        title: { es: "Por gastos en la adquisición de material escolar y libros de texto", en: "School supplies and textbooks" },
        who: {
          es: "Por cada descendiente en el segundo ciclo de Infantil, Primaria o ESO. El límite de renta sube a 33.000 € en familias numerosas. Las becas para lo mismo se restan.",
          en: "For each child in the second cycle of early-years, primary or compulsory secondary education. The income limit rises to 33,000 € for large families. Grants for the same thing are taken off.",
        },
        amount: {"kind": "fixed", "amountMinor": 12000},
        baseLimitMinor: 3300000,
        page: "gastos-adquisicion-material-escolar-libros-texto",
      },
      {
        id: "mc.birth",
        category: "family",
        title: { es: "Por nacimiento o adopción", en: "Birth or adoption" },
        who: {
          es: "100 € por el primer hijo, 200 € por el segundo y 300 € por el tercero o siguientes. Si los dos progenitores declaráis por separado, cada uno aplica la mitad.",
          en: "100 € for the first child, 200 € for the second and 300 € for the third or later. If both parents file separately, each takes half.",
        },
        amount: {"kind": "fixed", "amountMinor": 10000, "per": "newborn"},
        shared: true,
        baseLimitMinor: 3000000,
        page: "nacimiento-adopcion",
      },
      {
        id: "mc.disability",
        category: "other",
        title: { es: "Para contribuyentes con discapacidad", en: "Taxpayers with a disability" },
        who: {
          es: "Tener reconocida una discapacidad del 33 % o más.",
          en: "Having a recognised disability of 33% or more.",
        },
        amount: {"kind": "fixed", "amountMinor": 15000},
        baseLimitMinor: 4000000,
        page: "contribuyentes-discapacidad",
      },
      {
        id: "mc.home-help",
        category: "family",
        title: { es: "Por conciliación", en: "Work-life balance" },
        who: {
          es: "Tener contratada a una persona empleada de hogar para cuidar a descendientes menores de 12 años o a ascendientes mayores de 65, estando de alta como empleador y con rendimientos del trabajo o de tu actividad.",
          en: "Employing a household worker to care for children under 12 or parents over 65, being registered as an employer and with income from work or your activity.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "las cuotas que pagas por esa persona", "en": "the contributions you pay for that person"}, "maxMinor": 40000},
        baseLimitMinor: 3400000,
        page: "conciliacion",
      },
      {
        id: "mc.foster-elderly",
        category: "family",
        title: { es: "Por acogimiento no remunerado de mayores de sesenta y cinco años y/o personas con discapacidad", en: "Unpaid care at home of people over 65 or with a disability" },
        who: {
          es: "Por cada persona mayor de 65 años o con una discapacidad del 33 % o más que convive contigo más de 183 días al año, sin ayudas de la Región por ello. Un mayor de 65 no puede ser pariente hasta el cuarto grado.",
          en: "For each person over 65 or with a disability of 33% or more who lives with you more than 183 days a year, with no regional aid for it. A person over 65 cannot be a relative up to the fourth degree.",
        },
        amount: {"kind": "fixed", "amountMinor": 60000},
        page: "acogimiento-no-remunerado-mayores-65-discapac",
      },
      {
        id: "mc.rent",
        category: "housing",
        title: { es: "Por arrendamiento de vivienda habitual", en: "Rent of your home" },
        who: {
          es: "Tener 40 años o menos, o ser familia numerosa, o tener una discapacidad del 65 % o más. No ser titular de más de la mitad de otra vivienda y no pagar en efectivo. La base general menos el mínimo personal y familiar queda por debajo de 40.000 €, con una base del ahorro de 1.800 € como máximo.",
          en: "Being 40 or under, or a large family, or having a disability of 65% or more. Not owning more than half of another home and not paying in cash. The general base less the personal and family allowance stays under 40,000 €, with a savings base of 1,800 € at most.",
        },
        amount: {"kind": "percent", "percent": 10, "of": {"es": "lo pagado por el alquiler, sin la parte subvencionada", "en": "the rent paid, without the subsidised part"}, "fact": "home-rent", "maxMinor": 30000},
        maxAge: 40,
        netBaseLimitMinor: 4180000,
        taperFromMinor: 4000000,
        page: "arrendamiento-vivienda-habitual",
      },
      {
        id: "mc.working-women",
        category: "family",
        title: { es: "Para mujeres trabajadoras", en: "Working women" },
        who: {
          es: "Mujeres de alta en la Seguridad Social con hijos menores de 18 años: 300 € por el primero, 350 € por el segundo y 400 € por el tercero o siguientes. 400 € por cada ascendiente mayor de 75 años o con una discapacidad del 65 % o más que convive contigo. Se calcula por días trabajados.",
          en: "Women registered with Social Security with children under 18: 300 € for the first, 350 € for the second and 400 € for the third or later. 400 € for each parent over 75 or with a disability of 65% or more who lives with you. Worked out by days worked.",
        },
        amount: {"kind": "fixed", "amountMinor": 30000},
        baseLimitMinor: 2000000,
        page: "mujeres-trabajadoras",
      },
      {
        id: "mc.home-large-family",
        category: "housing",
        title: { es: "Por adquisición de nueva vivienda habitual o ampliación de la vivienda habitual actual por familias numerosas", en: "A new or larger home for large families" },
        who: {
          es: "Comprar o ampliar la vivienda en los cinco años desde que sois familia numerosa o desde cada hijo, con un 10 % más de superficie. 15 % en categoría especial.",
          en: "Buying or extending the home within five years of becoming a large family or of each child, with 10% more floor area. 15% in the special category.",
        },
        amount: {"kind": "percent", "percent": 10, "of": {"es": "lo pagado por la vivienda", "en": "what you paid for the home"}, "basisMaxMinor": 500000},
        page: "adquisicion-ampliacion-vivienda-habitual-familias-numerosas",
      },
      {
        id: "mc.single-parent",
        category: "family",
        title: { es: "Por familia monoparental", en: "Single-parent families" },
        who: {
          es: "Vivir solo con tus hijos menores, o mayores con discapacidad, sin otra persona que no sea un ascendiente. Con una base de 35.240 € como máximo.",
          en: "Living alone with your children under 18, or older with a disability, with no other person except a parent. With a base of 35,240 € at most.",
        },
        amount: {"kind": "fixed", "amountMinor": 30300},
        baseLimitMinor: 3524000,
        page: "familia-monoparental",
      },
      {
        id: "mc.languages",
        category: "education",
        title: { es: "Por gastos de enseñanza de idiomas", en: "Language lessons" },
        who: {
          es: "Idiomas extraescolares de hijos en Infantil, Primaria, ESO, Bachillerato o Formación Profesional. Hasta 300 € por hijo.",
          en: "After-school language lessons for children in early-years, primary, secondary, baccalaureate or vocational education. Up to 300 € per child.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "esos gastos", "en": "those costs"}, "maxMinor": 30000},
        baseLimitMinor: 2499999,
        page: "gastos-ensenanza-idiomas",
      },
      {
        id: "mc.internet",
        category: "other",
        title: { es: "Por gastos de acceso a Internet", en: "Internet access" },
        who: {
          es: "Línea de alta velocidad contratada este año para tu vivienda habitual en un municipio de menos de 15.000 habitantes, sin otras líneas anteriores.",
          en: "A high-speed line contracted this year for your home in a municipality of fewer than 15,000 people, with no earlier lines.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "las cuotas de alta y mensuales", "en": "the sign-up and monthly fees"}, "maxMinor": 30000},
        page: "gastos-acceso-internet",
      },
      {
        id: "mc.electric-vehicle",
        category: "other",
        title: { es: "Por gastos en la adquisición de vehículos eléctricos", en: "Buying an electric vehicle" },
        who: {
          es: "Turismo, moto o ciclomotor eléctrico nuevo, matriculado a tu nombre y mantenido cinco años. 22,5 % o 15 % con bases más altas, y nada desde 60.000 € en individual.",
          en: "A new electric car, motorbike or moped, registered in your name and kept five years. 22.5% or 15% with higher bases, and nothing from 60,000 € on a single return.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "el precio del vehículo", "en": "the price of the vehicle"}, "maxMinor": 700000},
        baseLimitMinor: 5999999,
        page: "gastos-adquisicion-vehiculos-electricos",
      },
      {
        id: "mc.charging-point",
        category: "housing",
        title: { es: "Por gastos en la instalación de infraestructuras de recarga de vehículos eléctricos", en: "Installing an electric-vehicle charging point" },
        who: {
          es: "Punto de recarga en un inmueble tuyo o en un garaje comunitario, para un vehículo de uso particular, que mantienes dos años.",
          en: "A charging point on your own property or in a shared garage, for a private-use vehicle, kept two years.",
        },
        amount: {"kind": "full", "of": {"es": "el coste de la instalación", "en": "the cost of the installation"}, "maxMinor": 400000},
        page: "gastos-instalacion-infraestructuras-recarga-vehiculos-electricos",
      },
      {
        id: "mc.glasses",
        category: "family",
        title: { es: "Por cristales graduados, lentes de contacto y soluciones de limpieza", en: "Prescription lenses, contact lenses and cleaning solutions" },
        who: {
          es: "Gastos de óptica de menores de 12 años que dan derecho al mínimo por descendientes. Hasta 100 € por declaración.",
          en: "Optical costs of children under 12 who give the right to the allowance for descendants. Up to 100 € per return.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "esos gastos", "en": "those costs"}, "maxMinor": 10000},
        page: "cristales-graduados-lentes-contacto-soluciones-limpieza",
      },
      {
        id: "mc.sport",
        category: "other",
        title: { es: "Por gastos asociados a la práctica del deporte y actividades saludables", en: "Sport and healthy activities" },
        who: {
          es: "Gimnasios, cuotas federativas, entrenadores, pilates o yoga, con factura. 100 % si tienes más de 65 años.",
          en: "Gyms, federation fees, trainers, pilates or yoga, with an invoice. 100% if you are over 65.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "esos gastos", "en": "those costs"}, "maxMinor": 15000},
        baseLimitMinor: 2500000,
        page: "gastos-asociados-practica-deporte-actividades-saludables",
      },
      {
        id: "mc.rare-diseases",
        category: "family",
        title: { es: "Por gastos asociados a las Enfermedades Raras", en: "Costs of rare diseases" },
        who: {
          es: "Gastos de cuidado de una persona con una enfermedad rara: tú, tu cónyuge o un descendiente o ascendiente a tu cargo. Con factura.",
          en: "Care costs of a person with a rare disease: you, your spouse or a dependent child or parent. With an invoice.",
        },
        amount: {"kind": "full", "of": {"es": "esos gastos de cuidado", "en": "those care costs"}, "maxMinor": 30000},
        page: "gastos-asociados-enfermedades-raras",
      },
      {
        id: "mc.social-economy",
        category: "investment",
        title: { es: "Por inversión en entidades de economía social", en: "Investment in social-economy bodies" },
        who: {
          es: "Entidad con domicilio fiscal en la Región de Murcia y una persona empleada a jornada completa. Tu participación no pasa del 40 % y se mantiene cinco años.",
          en: "A body with its tax domicile in the Región de Murcia and one full-time employee. Your stake stays at 40% or under and is kept five years.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "lo invertido", "en": "the amount invested"}, "maxMinor": 400000},
        page: "inversion-entidades-economia-social",
      },
      {
        id: "mc.vet",
        category: "other",
        title: { es: "Por gastos veterinarios", en: "Vet costs" },
        who: {
          es: "Servicios veterinarios a animales domésticos, con factura. Hasta 100 € por declaración.",
          en: "Vet services for pets, with an invoice. Up to 100 € per return.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "esos gastos", "en": "those costs"}, "maxMinor": 10000},
        baseLimitMinor: 2500000,
        page: "gastos-veterinarios",
      },
      {
        id: "mc.home-transitional",
        category: "housing",
        title: { es: "Régimen transitorio de la deducción por inversión en vivienda habitual", en: "Transitional regime of the credit for buying a home" },
        who: {
          es: "Solo si aplicaste las deducciones autonómicas por compra de vivienda nueva de 1998 a 2000, o la de jóvenes entre 2001 y 2012. 3 % con una base general menos mínimos inferior a 24.200 € y una base del ahorro de 1.800 € como máximo.",
          en: "Only if you took the regional credits for buying a new home from 1998 to 2000, or the one for young people between 2001 and 2012. 3% with a general base less allowances under 24,200 € and a savings base of 1,800 € at most.",
        },
        amount: {"kind": "formula", "text": {"es": "2 % de lo pagado en el año, en general", "en": "2% of what you paid in the year, as a rule"}},
        page: "regimen-transitorio-deduccion-inversion-vivienda-habitual",
      },
    ],
  },
  sources: [
    {
      title: "Manual práctico de Renta 2025. Parte 2. Deducciones autonómicas: Comunidad Autónoma de la Región de Murcia",
      publisher: "Agencia Tributaria",
      url: `${folderUrl}.html`,
      consultedOn,
    },
  ],
  assumptions: regionalCreditsAssumptions,
  status: "reviewed",
  pendingLegalBasis: regionalCreditsPending,
};
