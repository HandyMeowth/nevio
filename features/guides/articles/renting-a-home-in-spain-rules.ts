import type { Article } from "@/features/guides/articles/types";

export const rentingAHomeInSpainRules: Article = {
  slug: "renting-a-home-in-spain-rules",
  category: "living",
  language: "en",
  checkedOn: "2026-12-19",
  title: "Renting a home in Spain: the rules that protect you",
  description:
    "Deposit, extra guarantees, agency fees, yearly rent updates and rent limits in Barcelona, Madrid and Málaga, with the official sources.",
  intro:
    "Most people who move to Spain rent first. A long-term rental of your main home follows the Urban Leases Act (Ley de Arrendamientos Urbanos, LAU), and several of its rules changed in 2023 and again in October 2026. This article sums up what a landlord can and cannot ask, and what applies in Barcelona, Madrid and Málaga.",
  sections: [
    {
      heading: "What you pay when you sign",
      paragraphs: [
        "The deposit (fianza) is compulsory and equals one month of rent for a home. Regions can require the landlord to lodge it with a public body, and the landlord returns it when you leave, minus any damage or unpaid amounts.",
        "On top of the deposit, the landlord may ask for an additional guarantee, such as a cash amount or a bank guarantee. For a main-home rental it cannot exceed two months of rent.",
        "Since the Housing Act of May 2023, the agency fees and the costs of drawing up the contract are paid by the landlord, not by the tenant. If an agency asks you to pay its fee for a main-home rental, that is not allowed.",
      ],
    },
    {
      heading: "How much the rent can rise each year",
      paragraphs: [
        "A rental contract can say that the rent is updated once a year. For contracts signed since 26 May 2023, the update cannot exceed the reference index for rent updates (IRAV) that the national statistics institute (INE) publishes every month.",
        "Royal Decree-law 29/2026, in force since 8 October 2026 and validated by Congress on 12 November 2026, adds a temporary limit: for main-home rentals whose yearly update falls between 8 October 2026 and 31 December 2027, the rise cannot exceed 2% unless landlord and tenant agree otherwise.",
        "Check the date of your contract and the latest INE value before you accept a rise.",
      ],
    },
    {
      heading: "Rent limits in stressed areas",
      paragraphs: [
        "A region can declare a stressed residential market zone (zona de mercado residencial tensionado). In those zones, the rent of a new contract is limited, using the previous contract and the state reference price system (SERPAVI).",
        "Barcelona is a declared stressed zone, as part of the Catalan declaration. Madrid and Málaga are not: the Ministry of Housing's list of declared zones covers municipalities in Catalonia, the Basque Country, Navarre, Galicia and Asturias only.",
        "Wherever you live, you can look up the official reference price range for a home on the SERPAVI map of the Ministry of Housing. It is a useful benchmark before you sign, even outside stressed zones.",
      ],
    },
    {
      heading: "Temporary rentals",
      paragraphs: [
        "Since Royal Decree-law 29/2026, a rental of more than 31 days and up to 12 months must state a real, provable reason for the temporary stay. Past that period, or after more than two temporary contracts in a row, the contract is treated as a rental of your main home, with the protections above.",
        "Rooms rented in a shared flat are now covered by the same Act.",
      ],
    },
    {
      heading: "If you work from home",
      paragraphs: [
        "An autónomo who works from a rented home may be able to deduct part of the home's utility bills. See the guide on deductible expenses for the official rule.",
      ],
    },
  ],
  limits: [
    "Holiday and tourist rentals, rentals of business premises and buying a home are not covered.",
    "Catalonia and other regions have their own housing rules on top of the state rules: check the regional rules where you live.",
    "Housing rules changed several times in 2026. This article reflects the rules read on its check date.",
  ],
  sources: [
    {
      title: "Ley 29/1994, de 24 de noviembre, de Arrendamientos Urbanos (texto consolidado)",
      publisher: "Boletín Oficial del Estado",
      url: "https://boe.es/buscar/pdf/1994/BOE-A-1994-26003-consolidado.pdf",
      consultedOn: "2026-12-19",
    },
    {
      title: "Nota informativa: agencias inmobiliarias y gastos de gestión (art. 20 LAU tras la Ley 12/2023)",
      publisher: "Ministerio de Derechos Sociales, Consumo y Agenda 2030",
      url: "https://portal-cec.consumo.gob.es/sites/default/files/documentos/NI_AGENCIAS_INMOBILIARIAS_23_10_2024.pdf",
      consultedOn: "2026-12-19",
    },
    {
      title: "Índice de Referencia de Arrendamientos de Vivienda (IRAV): nota informativa",
      publisher: "Instituto Nacional de Estadística",
      url: "https://ine.es/prensa/IRAV.pdf",
      consultedOn: "2026-12-19",
    },
    {
      title: "Real Decreto-ley 29/2026, de 6 de octubre, medidas urgentes para la protección de la función social de la vivienda",
      publisher: "Boletín Oficial del Estado",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-2026-20823",
      consultedOn: "2026-12-19",
    },
    {
      title: "Convalidación del Real Decreto-ley 29/2026 (Resolución de 12 de noviembre de 2026)",
      publisher: "Boletín Oficial del Estado",
      url: "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-23755",
      consultedOn: "2026-12-19",
    },
    {
      title: "Consultar zonas de mercado residencial tensionado",
      publisher: "Ministerio de Vivienda y Agenda Urbana",
      url: "https://www.mivau.gob.es/vivienda/alquila-bien-es-tu-derecho/serpavi/consultar-zonas-de-mercado-residencial-tensionado",
      consultedOn: "2026-12-19",
    },
    {
      title: "La Ley de Vivienda ya protege a efectos plenos a 9,3 millones de personas (zonas declaradas por comunidad)",
      publisher: "Ministerio de Vivienda y Agenda Urbana",
      url: "https://www.mivau.gob.es/el-ministerio/sala-de-prensa/noticias/mie-29072026-0904",
      consultedOn: "2026-12-19",
    },
    {
      title: "Zonas tensionadas prorrogadas en Cataluña, incluida Barcelona (Resolución de 4 de diciembre de 2026)",
      publisher: "Boletín Oficial del Estado",
      url: "https://www.boe.es/boe/dias/2026/12/09/pdfs/BOE-A-2026-25915.pdf",
      consultedOn: "2026-12-19",
    },
    {
      title: "Mapa de precios de referencia del alquiler de vivienda (SERPAVI)",
      publisher: "La Moncloa, Ministerio de Vivienda y Agenda Urbana",
      url: "https://www.lamoncloa.gob.es/serviciosdeprensa/notasprensa/vivienda-agenda-urbana/Paginas/2024/mapa-precios-referencia-alquiler-vivienda.aspx",
      consultedOn: "2026-12-19",
    },
  ],
  tool: { href: "/newsletter", label: "Get housing and tax changes every Tuesday" },
};
