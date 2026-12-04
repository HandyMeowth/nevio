import type { Article } from "@/features/guides/articles/types";

export const movingToSpainFromItalyAsAutonomo: Article = {
  slug: "moving-to-spain-from-italy-as-autonomo",
  category: "moving",
  language: "en",
  checkedOn: "2026-12-04",
  title: "Moving from Italy to Spain as a self-employed professional",
  description:
    "For Italian freelancers moving to Spain: the 1977 tax treaty, when Spain taxes your worldwide income, which social security system covers you, and what to register in Spain.",
  intro:
    "Italian citizens can work as autónomos in Spain on the same terms as Spaniards. Before you move, three questions decide most of the paperwork: which country taxes you, which system covers you, and how you keep your Italian clients.",
  sections: [
    {
      heading: "Which country taxes your income",
      paragraphs: [
        "Spain treats you as tax resident when you spend more than 183 days of the calendar year in the country, or when the main base of your activities or economic interests is here. It also presumes you are resident when your spouse and dependent minor children live here, unless you prove otherwise.",
        "A Spanish tax resident pays income tax on worldwide income. Spain and Italy signed a tax treaty in Rome on 8 September 1977, published in the BOE on 22 December 1980. When both countries could treat you as resident, it decides which one does, and it prevents the same income from being taxed twice.",
      ],
    },
    {
      heading: "Which system covers you",
      paragraphs: [
        "Inside the EU you pay social contributions in one country at a time, as a rule the country where you actually work. If you settle and work in Spain, you join the Spanish self-employed scheme (RETA).",
        "If you only work in Spain for a limited time and keep your Italian activity, you may stay in the Italian system with a PD A1 form. Ask your Italian social security body before you leave.",
      ],
    },
    {
      heading: "What to register in Spain",
      paragraphs: [
        "If you stay more than three months, ask for the registration certificate for EU citizens. It carries your NIE.",
        "Then file Modelo 036 with the tax agency before you start, and register with the Seguridad Social on the day you start at the latest, up to 60 days before. If you keep Italian business clients, ask for an EU VAT number in the same Modelo 036.",
      ],
    },
    {
      heading: "Closing the Italian side",
      paragraphs: [
        "Moving does not close your Italian VAT number or your registration with the Italian social security. Close them, and record your move abroad, before you start in Spain.",
      ],
    },
  ],
  limits: [
    "The Italian side (closing your partita IVA, the last Italian tax return, Italian pensions) is not covered in detail: check it with the Italian authorities.",
    "Tax residence in the year of the move is decided case by case.",
  ],
  sources: [
    {
      title: "Convenio entre España e Italia para evitar la doble imposición en materia de impuestos sobre la renta (8 September 1977)",
      publisher: "Boletín Oficial del Estado",
      url: "https://boe.gob.es/buscar/pdf/1980/BOE-A-1980-27501-consolidado.pdf",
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
