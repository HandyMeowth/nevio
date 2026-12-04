import type { Article } from "@/features/guides/articles/types";

export const autonomoInSpainAsAForeigner: Article = {
  slug: "autonomo-in-spain-as-a-foreigner",
  category: "moving",
  language: "en",
  checkedOn: "2026-12-04",
  title: "Becoming autónomo in Spain as a foreigner",
  description:
    "What a foreigner needs to work as self-employed in Spain: the EU registration certificate and NIE, the two registrations with Hacienda and the Seguridad Social, tax residence and where you pay contributions.",
  intro:
    "Spain counts self-employed people as autónomos. The steps are the same for everyone once you have the right to work here: register with the tax agency, register with the Seguridad Social, then file every quarter. This article covers what changes when you come from another country.",
  sections: [
    {
      heading: "If you are an EU, EEA or Swiss citizen",
      paragraphs: [
        "You can work as self-employed in Spain on the same terms as a Spanish citizen. You do not need to wait for any document to start working.",
        "If you stay in Spain for more than three months, you must ask for the registration certificate for EU citizens (certificado de registro de ciudadano de la Unión). It carries your NIE, the foreigner identity number you will use with every Spanish administration.",
      ],
    },
    {
      heading: "If you come from outside the EU",
      paragraphs: [
        "You need a residence authorisation that lets you work as self-employed before you can register. Visas and permits are outside the scope of this article: check your case with the Oficina de Extranjería or a Spanish consulate.",
      ],
    },
    {
      heading: "The two registrations",
      paragraphs: [
        "Tax agency (Agencia Tributaria): you file Modelo 036, the census declaration, before you start the activity. The simplified Modelo 037 no longer exists since 3 February 2025.",
        "Seguridad Social: you register in the self-employed scheme (RETA) through the Import@ss portal, on the day you start at the latest and up to 60 days before. If you register after starting, the registration counts from the first day of that month and you pay the whole month.",
        "Both registrations should carry the same start date.",
      ],
    },
    {
      heading: "Where you pay income tax",
      paragraphs: [
        "Spain treats you as tax resident when you spend more than 183 days of the calendar year in the country, or when the main base of your activities or economic interests is in Spain. It also presumes you are resident when your spouse and the minor children who depend on you live here, unless you prove otherwise.",
        "A Spanish tax resident pays Spanish income tax (IRPF) on income from anywhere in the world. When another country also claims you, the tax treaty between the two countries decides, and it also prevents the same income from being taxed twice.",
      ],
    },
    {
      heading: "Where you pay social contributions",
      paragraphs: [
        "Inside the EU you are covered by one country at a time. As a basic rule, it is the country where you actually work, whatever your nationality or where you live. If you live and work in Spain as self-employed, that is the Spanish system.",
        "If you keep a self-employed activity in your home country and come to Spain only for a limited time, you may stay in your home system with a PD A1 form. Ask your home social security institution before you move.",
      ],
    },
    {
      heading: "After registration",
      paragraphs: [
        "New autónomos can pay a reduced contribution during their first months: see the guide on the reduced contribution.",
        "Every quarter you file Modelo 303 (VAT) and, in most cases, Modelo 130 (income tax paid on account). NEVIO works out both from your bank movements, tells you how much to set aside and prepares the official files for the tax agency site.",
      ],
    },
  ],
  limits: [
    "Visas, residence permits and work authorisations for non-EU citizens are not covered.",
    "Tax residence is decided case by case. When two countries could claim you, check the tax treaty with an adviser.",
    "Special regimes for people moving to Spain, and the Basque Country and Navarre, which have their own tax rules, are not covered.",
  ],
  sources: [
    {
      title: "Registering your residence: you can start working before you have the registration certificate",
      publisher: "European Union, Your Europe",
      url: "https://europa.eu/youreurope/citizens/residence/documents-formalities/registering-residence/indexamp_es.htm",
      consultedOn: "2026-12-04",
    },
    {
      title: "Certificate of registration as an EU national",
      publisher: "Ajuntament de Barcelona, International Welcome",
      url: "https://www.barcelona.cat/internationalwelcome/en/certificate-registration-eu-national",
      consultedOn: "2026-12-04",
    },
    {
      title: "Modelo 036, declaración censal (calendario del contribuyente 2026)",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/calendario-contribuyente/calendario-contribuyente-2026/informacion-sobre-presentacion-modelos-no-periodicos/modelo-036.html",
      consultedOn: "2026-12-04",
    },
    {
      title: "Alta en trabajo autónomo",
      publisher: "Tesorería General de la Seguridad Social",
      url: "https://portal.seg-social.gob.es/wps/portal/importass/importass/Categorias/altas%2C+bajas+y+modificaciones/altas+y+afiliacion+de+trabajadores/alta_trabajo_autonomo",
      consultedOn: "2026-12-04",
    },
    {
      title: "Contribuyentes por el IRPF: residencia habitual en territorio español (art. 9 Ley IRPF)",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-ayuda-presentacion/irpf-2025/3-cuestiones-generales/3_1-cuestiones-generales/3_1_1-contribuyentes-irpf.html",
      consultedOn: "2026-12-04",
    },
    {
      title: "EU social security coordination: which rules apply to you",
      publisher: "European Commission",
      url: "https://employment-social-affairs.ec.europa.eu/policies-and-activities/moving-working-europe/eu-social-security-coordination/which-rules-apply-you_en",
      consultedOn: "2026-12-04",
    },
    {
      title: "Social security cover abroad",
      publisher: "European Union, Your Europe",
      url: "https://europa.eu/youreurope/citizens/work/unemployment-and-benefits/country-coverage/index_en.htm",
      consultedOn: "2026-12-04",
    },
  ],
  tool: { href: "/calculadoras/cuota-autonomos", label: "Estimate my 2026 contribution" },
};
