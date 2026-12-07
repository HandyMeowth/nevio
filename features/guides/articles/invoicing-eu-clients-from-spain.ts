import type { Article } from "@/features/guides/articles/types";

export const invoicingEuClientsFromSpain: Article = {
  slug: "invoicing-eu-clients-from-spain",
  category: "filing",
  language: "en",
  checkedOn: "2026-12-04",
  title: "Invoicing business clients in other EU countries as an autónomo",
  description:
    "What a Spanish autónomo needs before invoicing a business in another EU country: the EU VAT number (ROI), who declares the VAT, and the Modelo 349 summary with its deadlines.",
  intro:
    "Many autónomos who move to Spain keep clients in their home country. When the client is a business established in another EU country, the invoice, the VAT and the returns work differently from a sale to a Spanish client.",
  sections: [
    {
      heading: "First: an EU VAT number",
      paragraphs: [
        "To provide services to businesses in other EU countries when the client is the one who declares the VAT, you need an EU VAT number (NIF-IVA). You get it by joining the register of intra-community operators (ROI).",
        "You ask for it in your census declaration, Modelo 036, by ticking box 582. You can do it when you register, or later with a change declaration before your first invoice to an EU business. Your NIF-IVA must appear on those invoices.",
      ],
    },
    {
      heading: "Who declares the VAT",
      paragraphs: [
        "For most services to a business established in another EU country, the client declares the VAT in its own country under the reverse charge mechanism. Your invoice then carries no Spanish VAT.",
        "Some services follow other rules, for example those linked to a property or an event. The tax agency's online service locator (Localizador de prestación de servicios) tells you, for your case, where the service is taxed, who declares the VAT and whether your invoice should include it.",
      ],
    },
    {
      heading: "Modelo 349: the summary of EU operations",
      paragraphs: [
        "Services to businesses in other EU countries are listed in Modelo 349, an information return. It contains no tax to pay.",
        "It is quarterly when your EU operations stayed at or under 50,000 EUR, excluding VAT, in the quarter and the four quarters before. You file it from 1 to 20 April, July and October, and from 1 to 30 January for the last quarter. Above 50,000 EUR it becomes monthly.",
        "Your quarterly Modelo 303 also has boxes for these operations. They carry no Spanish VAT, but they still have to be declared.",
      ],
    },
    {
      heading: "How NEVIO helps",
      paragraphs: [
        "When you invoice a client whose country is another EU member state without VAT, NEVIO's Taxes screen sums those invoices per client, with the EU VAT number and key S, ready to copy into Modelo 349. The same total is the box 59 figure of your Modelo 303.",
      ],
    },
    {
      heading: "Invoicing private individuals",
      paragraphs: [
        "When the client is a private person in another EU country, the rules change and Spanish or foreign VAT may apply depending on the service. Check the service locator before you invoice.",
      ],
    },
  ],
  limits: [
    "Sales of goods, distance sales and the EU one-stop shop (OSS) are not covered.",
    "Clients outside the EU are not covered.",
    "The exact VAT treatment depends on the service: use the tax agency's service locator for your case.",
  ],
  sources: [
    {
      title: "Identificación para realizar operaciones con otros empresarios dentro de la UE: ROI, VIES, NIF-IVA",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/iva/iva-operaciones-comercio-exterior/identificacion-realizar-operaciones-otros-empresarios-ue.html",
      consultedOn: "2026-12-04",
    },
    {
      title: "IVA, operaciones con el exterior: prestaciones de servicios",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/iva/iva-operaciones-comercio-exterior/prestaciones-servicios.html",
      consultedOn: "2026-12-04",
    },
    {
      title: "Folleto actividades económicas: operaciones intracomunitarias y modelo 349",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/folleto-actividades-economicas/5-impuesto-sobre-valor-anadido/5_9-operaciones-intracomunitarias.html",
      consultedOn: "2026-12-04",
    },
  ],
  tool: { href: "/calculadoras/modelo-303", label: "Estimate my Modelo 303" },
};
