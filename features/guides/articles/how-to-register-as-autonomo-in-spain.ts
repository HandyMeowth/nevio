import type { Article } from "@/features/guides/articles/types";

export const howToRegisterAsAutonomoInSpain: Article = {
  slug: "how-to-register-as-autonomo-in-spain",
  category: "start",
  language: "en",
  checkedOn: "2026-12-04",
  title: "How to register as autónomo in Spain, step by step",
  description:
    "The order of the steps to become autónomo in Spain in 2026: identification, Modelo 036 with the tax agency, registration with the Seguridad Social, the reduced contribution and your first quarter.",
  intro:
    "Becoming autónomo takes two registrations, one with the tax agency and one with the Seguridad Social, both before you start working. Here they are in order, with the deadlines that cost money when they are missed.",
  sections: [
    {
      heading: "1. Get ready to identify yourself online",
      paragraphs: [
        "You need your DNI or NIE and a way to sign in to the Spanish administrations: an electronic certificate, the electronic DNI or Cl@ve. Both registrations are done online.",
      ],
    },
    {
      heading: "2. Register with the tax agency: Modelo 036",
      paragraphs: [
        "Modelo 036 is the census declaration. It tells the tax agency what activity you carry out, where, from when, and which taxes apply to you. You file it before you start the activity.",
        "It replaces the simplified Modelo 037, which was removed by Orden HAC/1526/2024 with effect from 3 February 2025. Every autónomo now uses Modelo 036.",
      ],
    },
    {
      heading: "3. Register with the Seguridad Social",
      paragraphs: [
        "You register in the self-employed scheme (RETA) through the Import@ss portal. You must do it before you start, and you can do it up to 60 days in advance.",
        "If you register after you have started, the registration counts from the first day of that month and you pay the contribution for the whole month. Registering late can also cost you reductions on the contribution and bring a surcharge.",
        "When you register in time and your start date is not the first of the month, you can choose, up to three times a year, whether the registration takes effect on the first of the month or on your start date.",
        "The registration asks for an estimate of your monthly net income. It sets your contribution bracket, and you can change it during the year.",
      ],
    },
    {
      heading: "4. Check the reduced contribution",
      paragraphs: [
        "If it is your first registration, or your first one for some time, you may pay a reduced contribution during your first months. The guide on the reduced contribution gives the 2026 amount and how long it lasts.",
      ],
    },
    {
      heading: "5. Your first quarter",
      paragraphs: [
        "From the first invoice, keep every income and expense with its invoice or receipt. Every quarter you file Modelo 303 for VAT and, in most cases, Modelo 130 for income tax paid on account.",
        "In your first income tax returns, the net income from your activity can be reduced by 20%: in the first year with a positive result and the year after, up to 100,000 EUR of net income. It does not apply when more than half of your income comes from the employer you worked for the year before.",
        "NEVIO prepares both quarterly returns from your bank movements and tells you how much to set aside each month.",
      ],
    },
  ],
  limits: [
    "Registration as a company (sociedad) and the special groups of self-employed workers (agriculture, sea, artists) are not covered.",
    "Choosing the right activity code (epígrafe del IAE) depends on what you do: check it before you file Modelo 036.",
    "The Basque Country and Navarre have their own tax agencies.",
  ],
  sources: [
    {
      title: "Modelo 036, declaración censal (calendario del contribuyente 2026)",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/calendario-contribuyente/calendario-contribuyente-2026/informacion-sobre-presentacion-modelos-no-periodicos/modelo-036.html",
      consultedOn: "2026-12-04",
    },
    {
      title: "Orden HAC/1526/2024, which removes Modelo 037",
      publisher: "Boletín Oficial del Estado",
      url: "https://www.boe.es/boe/dias/2025/01/09/pdfs/BOE-A-2025-410.pdf",
      consultedOn: "2026-12-04",
    },
    {
      title: "Alta en trabajo autónomo",
      publisher: "Tesorería General de la Seguridad Social",
      url: "https://portal.seg-social.gob.es/wps/portal/importass/importass/Categorias/altas%2C+bajas+y+modificaciones/altas+y+afiliacion+de+trabajadores/alta_trabajo_autonomo",
      consultedOn: "2026-12-04",
    },
    {
      title: "Guía práctica de trabajo autónomo",
      publisher: "Tesorería General de la Seguridad Social",
      url: "https://portal.seg-social.gob.es/wps/portal/importass/importass/Colectivos/Trabajo+Autonomo/guia",
      consultedOn: "2026-12-04",
    },
    {
      title: "Alta en el RETA, manual de uso",
      publisher: "Seguridad Social",
      url: "https://www.seg-social.es/descarga/es/177778",
      consultedOn: "2026-12-04",
    },
    {
      title: "Estimación directa normal: cálculo del rendimiento neto",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/folleto-actividades-economicas/3-impuesto-sobre-renta-personas-fisicas/3_4-estimacion-directa-normal/3_4_1-calculo-rendimiento-neto.html",
      consultedOn: "2026-12-04",
    },
  ],
  tool: { href: "/calculadoras/cuota-autonomos", label: "Estimate my 2026 contribution" },
};
