import type { Article } from "@/features/guides/articles/types";

export const movingToSpainFromGermanyAsAutonomo: Article = {
  slug: "moving-to-spain-from-germany-as-autonomo",
  category: "moving",
  language: "en",
  checkedOn: "2026-12-04",
  title: "Moving from Germany to Spain as a self-employed professional",
  description:
    "For German freelancers moving to Spain: the 2011 tax treaty, when Spain taxes your worldwide income, the A1 certificate for a temporary stay, and what to register in Spain.",
  intro:
    "German citizens can work as autónomos in Spain on the same terms as Spaniards. The questions that matter are which country taxes your income, which system covers you, and what you register on each side.",
  sections: [
    {
      heading: "Which country taxes your income",
      paragraphs: [
        "Spain treats you as tax resident when you spend more than 183 days of the calendar year in the country, or when the main base of your activities or economic interests is here. It also presumes you are resident when your spouse and dependent minor children live here, unless you prove otherwise.",
        "A Spanish tax resident pays income tax on worldwide income. The Spain-Germany tax treaty, signed in Madrid on 3 February 2011 and published in the BOE on 30 July 2012, applies from the 2013 tax year. Where the treaty lets Germany tax some of your income, Spain gives you a deduction for international double taxation in your income tax return.",
      ],
    },
    {
      heading: "Which system covers you",
      paragraphs: [
        "Inside the EU you pay social contributions in one country at a time, as a rule the country where you actually work. If you settle and work in Spain, you join the Spanish self-employed scheme (RETA).",
        "If you only work in Spain for a limited time and stay under German social security, the A1 certificate proves it. Since 1 January 2022, self-employed people in Germany can only apply for it online, with the Deutsche Rentenversicherung.",
      ],
    },
    {
      heading: "What to register in Spain",
      paragraphs: [
        "If you stay more than three months, ask for the registration certificate for EU citizens. It carries your NIE.",
        "Then file Modelo 036 with the tax agency before you start, and register with the Seguridad Social on the day you start at the latest, up to 60 days before. If you keep German business clients, ask for an EU VAT number in the same Modelo 036.",
      ],
    },
    {
      heading: "Closing the German side",
      paragraphs: [
        "Moving does not close your German registrations. Deregister your activity and your address in Germany, and tell your German tax office, before you start in Spain.",
      ],
    },
  ],
  limits: [
    "The German side (deregistration, the last German tax return, German pensions and health insurance) is not covered in detail: check it with the German authorities.",
    "Tax residence in the year of the move is decided case by case. When both countries could claim you, the treaty decides: check it with an adviser.",
  ],
  sources: [
    {
      title: "Residentes con rentas en Alemania (folleto informativo)",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/folletos/folletos-residentes-rentas-extranjeras/alemania.html",
      consultedOn: "2026-12-04",
    },
    {
      title: "Convenio entre el Reino de España y la República Federal de Alemania para evitar la doble imposición (3 February 2011)",
      publisher: "Boletín Oficial del Estado",
      url: "https://www.boe.es/buscar/pdf/2012/BOE-A-2012-10212-consolidado.pdf",
      consultedOn: "2026-12-04",
    },
    {
      title: "EU social security coordination: which rules apply to you",
      publisher: "European Commission",
      url: "https://employment-social-affairs.ec.europa.eu/policies-and-activities/moving-working-europe/eu-social-security-coordination/which-rules-apply-you_en",
      consultedOn: "2026-12-04",
    },
    {
      title: "Seit 1. Januar: Selbstständige müssen A1-Bescheinigung online beantragen",
      publisher: "Deutsche Rentenversicherung",
      url: "https://www.deutsche-rentenversicherung.de/DRV/DE/Ueber-uns-und-Presse/Presse/Meldungen/2022/220104_tmn_a1_bescheinigung_selbstaendige.html",
      consultedOn: "2026-12-04",
    },
    {
      title: "Identificación para realizar operaciones con otros empresarios dentro de la UE: ROI, VIES, NIF-IVA",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/iva/iva-operaciones-comercio-exterior/identificacion-realizar-operaciones-otros-empresarios-ue.html",
      consultedOn: "2026-12-04",
    },
    {
      title: "Alta en trabajo autónomo",
      publisher: "Tesorería General de la Seguridad Social",
      url: "https://portal.seg-social.gob.es/wps/portal/importass/importass/Categorias/altas%2C+bajas+y+modificaciones/altas+y+afiliacion+de+trabajadores/alta_trabajo_autonomo",
      consultedOn: "2026-12-04",
    },
  ],
  tool: { href: "/calculadoras/cuota-autonomos", label: "Estimate my 2026 contribution" },
};
