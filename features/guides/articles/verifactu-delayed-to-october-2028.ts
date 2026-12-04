import type { Article } from "@/features/guides/articles/types";

export const verifactuDelayedToOctober2028: Article = {
  slug: "verifactu-delayed-to-october-2028",
  category: "news",
  language: "en",
  checkedOn: "2026-12-04",
  title: "Verifactu is delayed to October 2028: what it means for autónomos",
  description:
    "Royal Decree-law 43/2026 moves the Verifactu deadline for invoicing software to October 2028, the same date as mandatory e-invoicing for most businesses. What changes for autónomos and what does not.",
  intro:
    "Verifactu is the set of rules that invoicing software in Spain must follow, so that every invoice it issues is recorded and cannot be changed afterwards. Autónomos were due to comply in 2027. That date has moved.",
  sections: [
    {
      heading: "What changed",
      paragraphs: [
        "Royal Decree-law 43/2026, published in the BOE on 25 November 2026 and in force the next day, rewrites the deadline of the Verifactu regulation (Royal Decree 1007/2023) in its first final provision.",
        "It no longer sets a date of its own. Businesses and autónomos must have their invoicing systems adapted when the last deadline of mandatory e-invoicing between businesses ends.",
      ],
    },
    {
      heading: "Why October 2028",
      paragraphs: [
        "Mandatory e-invoicing between businesses and professionals (Royal Decree 238/2026) applies a set number of months after the ministerial order that runs the public e-invoicing service. That order, Orden HAC/1028/2026, was published on 5 October 2026 and came into force on 6 October 2026.",
        "Businesses invoicing more than 8 million EUR a year follow 12 months later. Everyone else, autónomos included, follows 24 months later, which puts both e-invoicing and Verifactu on 6 October 2028.",
      ],
    },
    {
      heading: "What it means for you today",
      paragraphs: [
        "Nothing changes in the way you file your quarterly returns. Your invoices must still carry the usual details, and you can keep the software you use now.",
        "Before October 2028, check that your invoicing software will follow Verifactu and can send and receive electronic invoices. The tax agency offers a free Verifactu invoicing app and a free public e-invoicing service.",
      ],
    },
  ],
  limits: [
    "The technical requirements of Verifactu and of the e-invoice formats are not covered.",
    "The 6 October 2028 date is calculated from the order's entry into force: the decree-law refers to the e-invoicing deadline without writing the date.",
    "The Basque Country and Navarre have their own invoicing systems.",
  ],
  sources: [
    {
      title: "Real Decreto-ley 43/2026, de 24 de noviembre (disposición final primera)",
      publisher: "Boletín Oficial del Estado",
      url: "https://www.boe.es/boe/dias/2026/11/25/pdfs/BOE-A-2026-24701.pdf",
      consultedOn: "2026-12-04",
    },
    {
      title: "Facturación electrónica: la solución pública de facturación, comienza la cuenta atrás",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/informacion-institucional/puede-interesar/analisis/2026/octubre/29/facturacion-electronica-solucion-publica-facturacion-atras.html",
      consultedOn: "2026-12-04",
    },
    {
      title: "Orden HAC/1028/2026, de 2 de octubre",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/iva/novedades-iva/novedades-normativa-2026/orden-hac-1028-2026-2-electronica.html",
      consultedOn: "2026-12-04",
    },
    {
      title: "Real Decreto 238/2026, de 25 de marzo",
      publisher: "Boletín Oficial del Estado",
      url: "https://www.boe.es/eli/es/rd/2026/03/25/238/con",
      consultedOn: "2026-12-04",
    },
    {
      title: "Presentación de declaraciones, ayuda técnica (aplicación gratuita VERI*FACTU de la AEAT)",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/consultas-informaticas/presentacion-declaraciones-ayuda-tecnica.html",
      consultedOn: "2026-12-04",
    },
  ],
  tool: { href: "/reglas", label: "See the rule change log" },
};
