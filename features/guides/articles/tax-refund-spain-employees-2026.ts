import type { Article } from "@/features/guides/articles/types";

export const taxRefundSpainEmployees2026: Article = {
  slug: "tax-refund-spain-employees-2026",
  category: "filing",
  language: "en",
  checkedOn: "2026-12-08",
  title: "Tax refund in Spain for employees: the 2026 Renta",
  description:
    "Employee in Spain? Your employer withholds income tax on an estimate. See whether the 2026 Renta pays you back, and whether you must file.",
  intro:
    "If you are an employee in Spain, your employer takes income tax (IRPF) from every payslip using an estimate of your year. The yearly return, the Renta, settles the real tax. When too much was withheld, the tax agency pays the difference back. Many newcomers never file and leave that money behind.",
  sections: [
    {
      heading: "When you usually get money back",
      paragraphs: [
        "You arrived or started work part way through the year, you changed jobs, you had a period without work, you have children your employer did not know about, or you earn close to the minimum wage.",
        "For 2026, employees with gross employment income up to 17,094 EUR get a deduction of 590.89 EUR, which falls gradually and ends at 20,048.45 EUR. It is applied only when you file.",
      ],
    },
    {
      heading: "Do you have to file?",
      paragraphs: [
        "With employment income only, you must file if you earn more than 22,000 EUR gross a year from one employer, or more than 15,876 EUR when the second and other employers paid you more than 1,500 EUR together.",
        "Below those limits filing is optional, but it is the only way to get a refund. If you are registered as self-employed (autónomo), you always file.",
      ],
    },
    {
      heading: "What you need",
      paragraphs: [
        "Your employer's withholding certificate (certificado de retenciones), or the sum of your payslips: gross pay, your Social Security contributions and the income tax withheld. You also need to know the region you lived in on 31 December.",
        "The campaign for the 2026 Renta opens in spring 2027. You file online on the tax agency's site (Renta Web), with Cl@ve, a digital certificate or a reference number, and you can check and correct the draft it prepares.",
      ],
    },
    {
      heading: "How NEVIO helps",
      paragraphs: [
        "NEVIO's free Renta calculator takes those figures and shows, line by line, whether you get money back or pay, and whether you must file. It runs in your browser, in English or Spanish, without an account.",
      ],
    },
  ],
  limits: [
    "Tax residents of Spain only: non-residents file a different form (Modelo 210).",
    "The Basque Country and Navarre have their own income tax.",
    "Regional credits, pension plans and rental income are not part of the free calculator.",
    "This is not tax advice.",
  ],
  sources: [
    {
      title: "Ley 35/2006 del IRPF, artículo 96 and additional provision 61",
      publisher: "BOE",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764",
      consultedOn: "2026-12-08",
    },
    {
      title: "Renta 2025 practical manual: who has to file",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c01-campana-declaracion-renta/quienes-estan-obligados-presentar-declaracion-irpf/delimitacion-obligacion-declarar-irpf.html",
      consultedOn: "2026-12-08",
    },
    {
      title: "Royal Decree-law 5/2026: deduction for employment income",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/static_files/Sede/Actualidad/Novedades/2026/BOLINFORM%20_RDL_5_2026.pdf",
      consultedOn: "2026-12-08",
    },
  ],
  tool: { href: "/calculadoras/renta", label: "Work out my 2026 Renta" },
};
