import type { RegionalCreditsValue } from "@/features/taxes/regional-credits";
import type { TaxRule } from "@/features/taxes/rules/types";
import { regionalCreditsAssumptions, regionalCreditsPending, regionalCreditsSubject } from "@/features/taxes/rules/es/regional-credits/shared";

const consultedOn = "2026-12-10";
const folderUrl =
  "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-andalucia";

/** Read by the savings screen too, so its card and this list cannot drift apart. */
export const anRent = { percent: 15, maxMinor: 120_000, maxAge: 34, baseLimitMinor: 2_500_000 } as const;

/** The two income limits Andalucía uses, on the general base plus the savings base of a single return. */
const lowLimit = 2_500_000;
const highLimit = 8_000_000;

/** Andalucía: the seventeen credits of the 2025 manual, in its order. */
export const regionalCreditsAn2026: TaxRule<RegionalCreditsValue> = {
  id: "es.irpf.regional-credits.an.2026",
  jurisdiction: "ES",
  subject: regionalCreditsSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    community: "AN",
    manualYear: 2025,
    folderUrl,
    credits: [
      {
        id: "an.home-purchase",
        category: "housing",
        title: {
          es: "Por inversión en vivienda habitual que tenga la consideración de protegida y por las personas jóvenes",
          en: "Buying a protected home, or a home when you are young",
        },
        who: {
          es: "Compra o rehabilitación de tu vivienda habitual, si está calificada como protegida o si tienes menos de 35 años.",
          en: "Buying or renovating your home, if it is officially protected housing or you are under 35.",
        },
        amount: { kind: "percent", percent: 6, of: { es: "lo pagado en el año", en: "what you paid in the year" }, basisMaxMinor: 904_000 },
        baseLimitMinor: lowLimit,
        page: "inversion-vivienda-habitual-protegida-personas-jovenes",
      },
      {
        id: "an.rent",
        category: "housing",
        title: { es: "Por cantidades invertidas en el alquiler de la vivienda habitual", en: "Rent of your home" },
        who: {
          es: "Tener menos de 35 años o más de 65, o ser víctima de violencia doméstica o de terrorismo, o tener una discapacidad. Hasta 1.500 € con discapacidad. Solo cuenta lo que paga quien firma el contrato, y se indica el NIF del arrendador.",
          en: "Being under 35 or over 65, or a victim of domestic violence or terrorism, or having a disability. Up to 1,500 € with a disability. Only what the tenant on the contract pays counts, and the landlord's tax number goes on the return.",
        },
        amount: {
          kind: "percent",
          percent: anRent.percent,
          of: { es: "lo pagado por el alquiler", en: "the rent paid" },
          fact: "home-rent",
          maxMinor: anRent.maxMinor,
        },
        maxAge: anRent.maxAge,
        baseLimitMinor: anRent.baseLimitMinor,
        page: "cantidades-invertidas-alquiler-vivienda-habitual",
      },
      {
        id: "an.birth",
        category: "family",
        title: {
          es: "Por nacimiento, adopción de hijos o acogimiento familiar de menores",
          en: "Birth, adoption or foster care of children",
        },
        who: {
          es: "El año del nacimiento, la adopción o el acogimiento. 400 € en municipios de menos de 3.000 habitantes y 200 € más por cada hijo en partos o adopciones múltiples. Si dos contribuyentes tienen derecho, se reparte a partes iguales. No se suma a la de familia numerosa.",
          en: "The year of the birth, adoption or fostering. 400 € in municipalities of fewer than 3,000 people and 200 € more per child in multiple births or adoptions. If two taxpayers have the right, it is split in halves. It cannot be added to the large-family credit.",
        },
        amount: { kind: "fixed", amountMinor: 20_000, per: "newborn" },
        shared: true,
        page: "nacimiento-adopcion-acogimiento",
      },
      {
        id: "an.international-adoption",
        category: "family",
        title: { es: "Por adopción de hijos en el ámbito internacional", en: "International adoption of children" },
        who: {
          es: "Por cada hijo, el año en que la adopción se inscribe en el Registro Civil. Si dos contribuyentes tienen derecho, se reparte a partes iguales. No se suma a la de nacimiento o adopción por el mismo hijo.",
          en: "For each child, the year the adoption is entered in the Civil Register. If two taxpayers have the right, it is split in halves. It cannot be added to the birth or adoption credit for the same child.",
        },
        amount: { kind: "fixed", amountMinor: 60_000 },
        baseLimitMinor: highLimit,
        page: "adopcion-hijos-ambito-internacional",
      },
      {
        id: "an.single-parent",
        category: "family",
        title: {
          es: "Para el padre o madre de familia monoparental y, en su caso, con ascendientes mayores de 75 años",
          en: "Single parents, and those who also live with a parent over 75",
        },
        who: {
          es: "Ser padre o madre de una familia monoparental a 31 de diciembre. 100 € más por cada ascendiente que conviva contigo y dé derecho al mínimo estatal por ascendientes mayores de 75 años.",
          en: "Being the parent of a single-parent family on 31 December. 100 € more for each parent or grandparent who lives with you and gives the right to the state allowance for ascendants over 75.",
        },
        amount: { kind: "fixed", amountMinor: 10_000 },
        baseLimitMinor: highLimit,
        page: "padre-madre-familia-monoparental-ascendientes-anos",
      },
      {
        id: "an.large-family",
        category: "family",
        title: { es: "Para familia numerosa", en: "Large families" },
        who: {
          es: "Tener el título de familia numerosa a 31 de diciembre. 400 € en categoría especial. No se suma a la de nacimiento, adopción o acogimiento.",
          en: "Holding the large-family title on 31 December. 400 € in the special category. It cannot be added to the birth, adoption or fostering credit.",
        },
        amount: { kind: "fixed", amountMinor: 20_000 },
        baseLimitMinor: lowLimit,
        page: "familia-numerosa",
      },
      {
        id: "an.education",
        category: "education",
        title: { es: "Por gastos educativos", en: "Education costs" },
        who: {
          es: "Enseñanza escolar o extraescolar de idiomas, de informática o de ambas, de descendientes que dan derecho al mínimo por descendientes. Hasta 150 € por cada uno. Incluye academias y escuelas oficiales de idiomas.",
          en: "School or after-school teaching of languages, computing or both, for children who give the right to the allowance for descendants. Up to 150 € for each. It includes language schools.",
        },
        amount: { kind: "percent", percent: 15, of: { es: "esos gastos", en: "those costs" }, maxMinor: 15_000 },
        baseLimitMinor: highLimit,
        page: "gastos-educativos",
      },
      {
        id: "an.disability",
        category: "other",
        title: { es: "Para contribuyentes con discapacidad", en: "Taxpayers with a disability" },
        who: {
          es: "Tener reconocida una discapacidad del 33 % o más.",
          en: "Having a recognised disability of 33% or more.",
        },
        amount: { kind: "fixed", amountMinor: 15_000 },
        baseLimitMinor: lowLimit,
        page: "contribuyentes-discapacidad",
      },
      {
        id: "an.partner-disability",
        category: "family",
        title: {
          es: "Para contribuyentes con cónyuges o parejas de hecho con discapacidad",
          en: "Taxpayers whose spouse or partner has a disability",
        },
        who: {
          es: "Cónyuge o pareja de hecho con una discapacidad del 65 % o más que no presenta su propia declaración. No se aplica si esa persona ya aplicó la deducción para contribuyentes con discapacidad.",
          en: "A spouse or registered partner with a disability of 65% or more who does not file their own return. It does not apply if that person already took the credit for taxpayers with a disability.",
        },
        amount: { kind: "fixed", amountMinor: 10_000 },
        baseLimitMinor: lowLimit,
        page: "contribuyentes-conyuges-parejas-hecho-discapacidad",
      },
      {
        id: "an.disability-care",
        category: "family",
        title: { es: "Por asistencia a personas con discapacidad", en: "Care of people with a disability" },
        who: {
          es: "Por cada persona que da derecho al mínimo por discapacidad de ascendientes o descendientes. Si necesita ayuda de terceras personas, además el 20 % de la cuota fija que pagas como empleador de hogar, hasta 500 € al año.",
          en: "For each person who gives the right to the disability allowance for ascendants or descendants. If they need another person's help, also 20% of the fixed contribution you pay as a household employer, up to 500 € a year.",
        },
        amount: { kind: "fixed", amountMinor: 10_000 },
        baseLimitMinor: highLimit,
        page: "asistencia-personas-discapacidad",
      },
      {
        id: "an.home-help",
        category: "family",
        title: { es: "Por ayuda doméstica", en: "Help at home" },
        who: {
          es: "Ser titular del hogar que emplea a una persona, o su cónyuge o pareja inscrita: progenitores con hijos a cargo cuando los dos tenéis rendimientos del trabajo o de actividades económicas, o cuando uno tiene 75 años o más.",
          en: "Being the head of the household that employs a person, or their spouse or registered partner: parents with dependent children when both have income from work or self-employment, or when one is 75 or over.",
        },
        amount: {
          kind: "percent",
          percent: 20,
          of: { es: "las cotizaciones que pagas por la persona empleada de hogar", en: "the contributions you pay for the household employee" },
          maxMinor: 50_000,
        },
        page: "ayuda-domestica",
      },
      {
        id: "an.new-companies",
        category: "investment",
        title: {
          es: "Por inversión en la adquisición de acciones y participaciones sociales como consecuencia de acuerdos de constitución de sociedades o ampliación de capital en las sociedades mercantiles",
          en: "Investment in shares when a company is set up or increases its capital",
        },
        who: {
          es: "Sociedad con domicilio social y fiscal en Andalucía. Tu participación con la de tu familia no pasa del 40 % y se mantiene tres años. 50 % y hasta 12.000 € si la sociedad nace de una universidad o un centro de investigación.",
          en: "A company with its registered office and tax domicile in Andalucía. Your stake with your family's stays at 40% or under and is kept three years. 50% and up to 12,000 € if the company comes from a university or research centre.",
        },
        amount: { kind: "percent", percent: 20, of: { es: "lo invertido en el año", en: "the amount invested in the year" }, maxMinor: 400_000 },
        page: "inversion-adquisicion-acciones-participaciones-sociales",
      },
      {
        id: "an.legal-defence",
        category: "other",
        title: { es: "Para gastos de defensa jurídica de la relación laboral", en: "Legal costs of an employment dispute" },
        who: {
          es: "Procedimientos judiciales de despido, de extinción de contrato o de reclamación de cantidades. Guarda los justificantes.",
          en: "Court proceedings over a dismissal, the end of a contract or a claim for pay. Keep the receipts.",
        },
        amount: { kind: "full", of: { es: "los gastos de defensa jurídica", en: "the legal costs" }, maxMinor: 20_000 },
        page: "gastos-defensa-juridica-relacion-laboral",
      },
      {
        id: "an.donations-environment",
        category: "donations",
        title: { es: "Por donativos con finalidad ecológica", en: "Gifts for the environment" },
        who: {
          es: "Donativos a entidades públicas andaluzas que defienden el medio ambiente, o a entidades sin ánimo de lucro con fin exclusivamente ambiental inscritas en registros andaluces.",
          en: "Gifts to Andalusian public bodies that defend the environment, or to non-profit bodies with a solely environmental purpose on Andalusian registers.",
        },
        amount: { kind: "percent", percent: 10, of: { es: "lo donado", en: "the gifts" }, maxMinor: 15_000 },
        page: "donativos-finalidad-ecologica",
      },
      {
        id: "an.sport",
        category: "other",
        title: { es: "Para fomentar el ejercicio físico y la práctica deportiva", en: "Exercise and sport" },
        who: {
          es: "Cuotas de gimnasios, centros deportivos, clubes, federaciones o secciones deportivas, tuyas, de tu cónyuge o pareja inscrita y de ciertos descendientes o ascendientes.",
          en: "Membership fees of gyms, sports centres, clubs, federations or sports sections, yours, your spouse's or registered partner's and those of certain children or parents.",
        },
        amount: { kind: "percent", percent: 15, of: { es: "esas cuotas", en: "those fees" }, maxMinor: 10_000 },
        page: "fomentar-ejercicio-fisico-practica-deportiva",
      },
      {
        id: "an.vet",
        category: "other",
        title: {
          es: "Por gastos veterinarios derivados de la adquisición de animales de compañía o de la tenencia de perros de asistencia",
          en: "Vet costs of a new pet or of an assistance dog",
        },
        who: {
          es: "Vacunación, desparasitación, tratamientos obligatorios y esterilización, con factura. Durante un año desde la adquisición del animal, o tres si es una adopción, para animales adquiridos desde 2025. En perros de asistencia, mientras los tengas.",
          en: "Vaccination, deworming, compulsory treatments and neutering, with an invoice. For a year from getting the animal, or three if it is adopted, for animals acquired from 2025. For assistance dogs, for as long as you keep them.",
        },
        amount: { kind: "percent", percent: 30, of: { es: "esos gastos veterinarios", en: "those vet costs" }, maxMinor: 10_000 },
        baseLimitMinor: highLimit,
        page: "gastos-veterinarios-derivados-adquisicion-animales-compania",
      },
      {
        id: "an.coeliac",
        category: "family",
        title: { es: "Para familias con enfermedad celíaca diagnosticada", en: "Families with diagnosed coeliac disease" },
        who: {
          es: "Por cada persona de la familia con el diagnóstico, con informe médico oficial. Si varios contribuyentes tienen derecho por la misma persona, se reparte a partes iguales.",
          en: "For each person in the family with the diagnosis, with an official medical report. If several taxpayers have the right for the same person, it is split equally.",
        },
        amount: { kind: "fixed", amountMinor: 10_000 },
        page: "familias-enfermedad-celiaca-diagnosticada",
      },
    ],
  },
  sources: [
    {
      title: "Manual práctico de Renta 2025. Parte 2. Deducciones autonómicas: Comunidad Autónoma de Andalucía",
      publisher: "Agencia Tributaria",
      url: `${folderUrl}.html`,
      consultedOn,
    },
  ],
  assumptions: regionalCreditsAssumptions,
  status: "reviewed",
  pendingLegalBasis: regionalCreditsPending,
};
