import type { Article } from "@/features/guides/articles/types";

export const autonomoAndEmployeeAtTheSameTime: Article = {
  slug: "autonomo-and-employee-at-the-same-time",
  category: "start",
  language: "en",
  checkedOn: "2026-12-07",
  title: "Autónomo and employee at the same time (pluriactividad)",
  description:
    "You can work for an employer and as an autónomo in Spain at the same time. What you pay twice, the Social Security refund above 17,323.68 EUR in 2026, and what changes in your income tax.",
  intro:
    "Many people start their own activity while keeping a salaried job. Spain allows it: you are then registered in two schemes at once, the general one through your employer and the self-employed one (RETA) yourself. This is called pluriactividad.",
  sections: [
    {
      heading: "What you pay",
      paragraphs: [
        "Your employer keeps paying its share and withholding yours from your salary. You also pay your autónomo contribution, set by the net income of your activity like any other autónomo.",
      ],
    },
    {
      heading: "The refund in 2026",
      paragraphs: [
        "When the contributions for common contingencies of both schemes together, the employer's share included, exceed 17,323.68 EUR in 2026, the Social Security refunds 50% of the excess. The refund cannot exceed 50% of what you paid as an autónomo for common contingencies.",
        "It is paid within four months of the yearly adjustment of your autónomo contribution. In most cases you do not have to ask for it.",
      ],
    },
    {
      heading: "Your income tax",
      paragraphs: [
        "Your salary and your activity are added in the same yearly return. Anyone registered as an autónomo at any time of the year must file that return, whatever their income.",
        "Your salary already has income tax withheld. For the activity, you file Modelo 130 each quarter unless at least 70% of your professional income had withholding the year before.",
      ],
    },
    {
      heading: "How NEVIO helps",
      paragraphs: [
        "Enter your net salary once and NEVIO adds it to your income tax estimate, so the tax of your activity is worked out at your real marginal rate. The Savings screen reminds you of the refund.",
      ],
    },
  ],
  limits: [
    "The reduced contribution for people in pluriactividad who register as autónomos for the first time is not covered.",
    "Your employment contract may limit working for others in the same field. Check it before you start.",
  ],
  sources: [
    {
      title: "Régimen Especial de Trabajadores Autónomos: base de cotización 2026 (pluriactividad)",
      publisher: "Seguridad Social",
      url: "https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/CotizacionRecaudacionTrabajadores/10721/10724/1320/1322/base%20de%20cotizacion?changeLanguage=es",
      consultedOn: "2026-12-02",
    },
    {
      title: "Modelo 130, instrucciones",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/impuestos-tasas/impuesto-sobre-renta-personas-fisicas/modelo-130-irpf______esionales-estimacion-directa-fraccionado_/instrucciones.html",
      consultedOn: "2026-12-04",
    },
  ],
  tool: { href: "/guias/pluriactividad-autonomo-y-asalariado", label: "Read the detailed guide" },
};
