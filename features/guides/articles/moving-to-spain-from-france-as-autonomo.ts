import type { Article } from "@/features/guides/articles/types";

export const movingToSpainFromFranceAsAutonomo: Article = {
  slug: "moving-to-spain-from-france-as-autonomo",
  category: "moving",
  language: "en",
  checkedOn: "2026-12-04",
  title: "Moving from France to Spain as a self-employed professional",
  description:
    "For French freelancers moving to Spain: which country taxes you, where you pay social contributions, what to register in Spain and what to check before you keep French clients.",
  intro:
    "French citizens can work as autónomos in Spain on the same terms as Spaniards. The questions that matter are which country taxes your income, which system covers you, and how you invoice the clients you keep in France.",
  sections: [
    {
      heading: "Which country taxes your income",
      paragraphs: [
        "Spain treats you as tax resident when you spend more than 183 days of the calendar year in the country, or when the main base of your activities or economic interests is here. A Spanish tax resident pays income tax on worldwide income.",
        "France and Spain have a tax treaty, in force since 1 July 1997. When both countries could treat you as resident, the treaty decides which one does, and it prevents the same income from being taxed twice.",
        "The year you move is the hardest to read: check it with an adviser who knows both systems.",
      ],
    },
    {
      heading: "Which system covers you",
      paragraphs: [
        "Inside the EU you pay social contributions in one country at a time, as a rule the country where you actually work. If you settle and work in Spain, you join the Spanish self-employed scheme (RETA) and stop contributing in France for that activity.",
        "If you only come to Spain for a limited time and keep your French activity, you may stay covered in France with a PD A1 form. Ask your French social security body before you leave.",
      ],
    },
    {
      heading: "What to register in Spain",
      paragraphs: [
        "If you stay more than three months, ask for the registration certificate for EU citizens. It carries your NIE.",
        "Then file Modelo 036 with the tax agency before you start, and register with the Seguridad Social on the day you start at the latest, up to 60 days before. The step-by-step article lists what each registration asks for.",
      ],
    },
    {
      heading: "Keeping French clients",
      paragraphs: [
        "When you invoice a business established in France from Spain, the VAT treatment differs from a sale to a Spanish client, and the Modelo 036 has its own section for operations with other EU countries. Fill it in when you register, or change it before your first invoice to a French business.",
        "Invoices to private individuals in France follow other rules. Check your case before you invoice.",
      ],
    },
    {
      heading: "Closing your French activity",
      paragraphs: [
        "Moving does not close your French registration. Declare the end of your activity and your change of address to the French administrations before you start in Spain, so that you do not pay contributions in both countries for the same months.",
      ],
    },
  ],
  limits: [
    "The French side (closing a micro-entreprise, the last French tax return, French pensions) is not covered in detail: check it with the French administrations.",
    "The VAT treatment of each kind of client and service is not detailed here.",
    "Tax residence in the year of the move is decided case by case.",
  ],
  sources: [
    {
      title: "Contribuyentes por el IRPF: residencia habitual en territorio español (art. 9 Ley IRPF)",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-ayuda-presentacion/irpf-2025/3-cuestiones-generales/3_1-cuestiones-generales/3_1_1-contribuyentes-irpf.html",
      consultedOn: "2026-12-04",
    },
    {
      title: "Convention entre la France et l'Espagne en matière d'impôts sur le revenu et sur la fortune",
      publisher: "impots.gouv.fr",
      url: "https://WWW.impots.gouv.fr/sites/default/files/media/10_conventions/espagne/espagne_convention-avec-l-espagne-impot-sur-le-revenu-impot-sur-la-fortune_fd_1824.pdf",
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
  ],
  tool: { href: "/calculadoras/cuota-autonomos", label: "Estimate my 2026 contribution" },
};
