import type { Article } from "@/features/guides/articles/types";

export const modelo303QuarterlyVatReturn: Article = {
  slug: "modelo-303-quarterly-vat-return",
  category: "filing",
  language: "en",
  checkedOn: "2026-12-07",
  title: "Modelo 303: the quarterly VAT return of autónomos, explained",
  description:
    "What Modelo 303 is, how the result is worked out, the 2026 deadlines and what happens when you paid more VAT than you charged. For autónomos in Spain.",
  intro:
    "Every quarter, most autónomos settle their VAT with the tax agency on Modelo 303. It is the difference between the VAT you charged on your invoices and the VAT you paid on your business expenses.",
  sections: [
    {
      heading: "How the result is worked out",
      paragraphs: [
        "VAT charged (IVA repercutido): the VAT on the invoices you issued in the quarter, at 21%, 10% or 4% depending on what you sell. VAT paid (IVA soportado): the deductible VAT on your business purchases, backed by an invoice in your name.",
        "If you charged more than you paid, you pay the difference. If you paid more, the difference is carried to the next quarters. You can only ask for a refund in the return of the last quarter, unless you are in the monthly refund scheme (REDEME).",
      ],
    },
    {
      heading: "The 2026 deadlines",
      paragraphs: [
        "From the 1st to the 20th of April, July and October for the first three quarters. The fourth quarter of 2026 is filed until 1 February 2027, because 30 January falls on a Saturday.",
        "With direct debit, the deadline ends five days earlier.",
      ],
    },
    {
      heading: "Who does not file it",
      paragraphs: [
        "Autónomos whose whole activity is exempt from VAT, such as many health and education services. Invoices to businesses in other EU countries usually carry no Spanish VAT but are still declared on Modelo 303, and on Modelo 349.",
      ],
    },
    {
      heading: "How NEVIO helps",
      paragraphs: [
        "NEVIO works out your Modelo 303 from the VAT of your invoices and of your business movements, explains each box, and prepares the file in the official format for you to import and file on the Sede.",
      ],
    },
  ],
  limits: [
    "The equivalence surcharge, the simplified VAT scheme and other special schemes are not covered.",
    "The Canary Islands (IGIC), Ceuta and Melilla have their own indirect taxes.",
  ],
  sources: [
    {
      title: "Modelo 303 deadline",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/iva/presentar-declaracion-iva-modelo-303/plazo-presentacion-modelo-303.html",
      consultedOn: "2026-12-02",
    },
    {
      title: "Modelo 303, instrucciones 2025",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/iva/modelo-303-iva-autoliquidacion_/instrucciones-2025.html",
      consultedOn: "2026-12-07",
    },
    {
      title: "VAT rates 2026",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/static_files/Sede/Tema/IVA/IVA_reperc/Tipos_IVA_2026_26_02_2026.pdf",
      consultedOn: "2026-12-02",
    },
  ],
  tool: { href: "/calculadoras/modelo-303", label: "Estimate my Modelo 303" },
};
