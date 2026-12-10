import type { Article } from "@/features/guides/articles/types";

export const movingToSpainFromTheUsAsAutonomo: Article = {
  slug: "moving-to-spain-from-the-us-as-autonomo",
  category: "moving",
  language: "en",
  checkedOn: "2026-12-10",
  title: "Moving from the US to Spain as a self-employed professional",
  description:
    "For American freelancers settling in Spain: your right to work, why you still file a US return, the 1990 tax treaty, and how the US-Spain Social Security agreement stops you paying self-employment tax twice.",
  intro:
    "An American autónomo in Spain deals with two tax systems at once. Spain taxes you as a resident; the United States still expects a return because you are a citizen. Before both comes your right to live and work here. Here is what applies, and the one certificate that saves most self-employed Americans from paying social security twice.",
  sections: [
    {
      heading: "First: your right to live and work in Spain",
      paragraphs: [
        "US citizens are not EU citizens, so the general immigration rules apply. The usual route for an autónomo is the initial residence and self-employment authorisation, requested in person at the Spanish consulate for the place where you live.",
        "If most of your clients are outside Spain, the international teleworker visa is another route. As a self-employed teleworker you may work for Spanish clients as long as that work stays at or under 20% of your total professional activity, and you join the Spanish self-employed scheme (RETA) yourself.",
      ],
    },
    {
      heading: "Spain taxes you as a resident",
      paragraphs: [
        "Spain treats you as tax resident when you spend more than 183 days of the calendar year in the country, or when the main base of your activities or economic interests is here. A Spanish tax resident pays income tax on worldwide income, and as an autónomo you file the quarterly Modelo 130 and Modelo 303 like everyone else.",
        "The Spain-US tax treaty, signed in Madrid on 22 February 1990 and amended by a protocol in force since 27 November 2019, decides which country may tax each kind of income and how double taxation is relieved.",
      ],
    },
    {
      heading: "The US still expects a return",
      paragraphs: [
        "As a US citizen you keep filing a US income tax return while you live abroad, reporting your worldwide income. If your net earnings from self-employment are 400 USD or more, you must file even when your gross income is below the usual threshold.",
        "Two tools reduce or remove the US tax: the foreign earned income exclusion (Form 2555) and the foreign tax credit for the tax you pay in Spain. They only apply if you file. Foreign bank accounts, including your Spanish ones, may also have to be reported to the US Treasury.",
      ],
    },
    {
      heading: "Social security: pay in one country only",
      paragraphs: [
        "The foreign earned income exclusion does not remove US self-employment tax: the IRS counts all your self-employment income for it, even the part excluded from income tax.",
        "This is where the US-Spain Social Security agreement helps. A self-employed person who would be covered by both systems is covered only by the country where they reside. Living in Spain, you pay your contributions in Spain through the RETA, and not US self-employment tax on the same earnings.",
        "To prove it, ask the Spanish Social Security (Tesorería General de la Seguridad Social) for a certificate of coverage. On your US return, mark the earnings as exempt under the agreement on Schedule SE and attach a copy of the Spanish certificate, every year you are exempt.",
      ],
    },
    {
      heading: "What to register in Spain",
      paragraphs: [
        "Your residence card carries your NIE, the number you use everywhere in Spain.",
        "Then file Modelo 036 with the tax agency before you start, and register with the Seguridad Social on the day you start at the latest, up to 60 days before.",
      ],
    },
  ],
  limits: [
    "The US side is only outlined: the exact US return, the exclusion and the credit depend on your case. Check them with a US tax preparer who knows Spain.",
    "State taxes in the US, US retirement accounts and US investment funds held from Spain are not covered.",
    "Each residence route has more requirements (means, health insurance, a business plan for some activities): check the full list with the consulate before you apply.",
  ],
  sources: [
    {
      title: "Autorización inicial de residencia temporal y trabajo por cuenta propia (Hoja 14)",
      publisher: "Ministerio de Inclusión, Seguridad Social y Migraciones",
      url: "https://www.inclusion.gob.es/web/migraciones/w/autorizacion-inicial-de-residencia-temporal-y-trabajo-por-cuenta-propia",
      consultedOn: "2026-12-10",
    },
    {
      title: "Preguntas frecuentes: autorizaciones de residencia y trabajo de teletrabajadores internacionales",
      publisher: "Ministerio de Inclusión, Seguridad Social y Migraciones",
      url: "https://bibliovirtual.inclusion.gob.es/documents/d/unidadgrandesempresas/nomadas-digitales-faqs-espanol",
      consultedOn: "2026-12-10",
    },
    {
      title: "Convenio entre el Reino de España y los Estados Unidos de América para evitar la doble imposición (texto consolidado)",
      publisher: "Boletín Oficial del Estado",
      url: "https://boe.gob.es/buscar/pdf/1990/BOE-A-1990-30940-consolidado.pdf",
      consultedOn: "2026-12-10",
    },
    {
      title: "U.S. citizens and resident aliens abroad: filing requirements",
      publisher: "Internal Revenue Service",
      url: "https://www.irs.gov/individuals/international-taxpayers/u-s-citizens-and-resident-aliens-abroad-filing-requirements",
      consultedOn: "2026-12-10",
    },
    {
      title: "Self-employment tax for businesses abroad",
      publisher: "Internal Revenue Service",
      url: "https://www.irs.gov/individuals/international-taxpayers/self-employment-tax-for-businesses-abroad",
      consultedOn: "2026-12-10",
    },
    {
      title: "Publication 54, Tax Guide for U.S. Citizens and Resident Aliens Abroad",
      publisher: "Internal Revenue Service",
      url: "https://www.irs.gov/publications/p54",
      consultedOn: "2026-12-10",
    },
    {
      title: "Totalization Agreement with Spain",
      publisher: "U.S. Social Security Administration",
      url: "https://www.ssa.gov/international/Agreement_Pamphlets/spain.html",
      consultedOn: "2026-12-10",
    },
    {
      title: "RS 02001.475: Self-Employment Rule, U.S.-Spanish Agreement",
      publisher: "U.S. Social Security Administration",
      url: "https://secure.ssa.gov/poms.nsf/lnx/0302001475",
      consultedOn: "2026-12-10",
    },
    {
      title: "Alta en trabajo autónomo",
      publisher: "Tesorería General de la Seguridad Social",
      url: "https://portal.seg-social.gob.es/wps/portal/importass/importass/Categorias/altas%2C+bajas+y+modificaciones/altas+y+afiliacion+de+trabajadores/alta_trabajo_autonomo",
      consultedOn: "2026-12-10",
    },
  ],
  tool: { href: "/calculadoras/cuota-autonomos", label: "Estimate my 2026 contribution" },
};
