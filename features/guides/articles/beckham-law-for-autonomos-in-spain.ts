import type { Article } from "@/features/guides/articles/types";

export const beckhamLawForAutonomosInSpain: Article = {
  slug: "beckham-law-for-autonomos-in-spain",
  category: "moving",
  language: "en",
  widget: "beckham-check",
  checkedOn: "2026-12-10",
  title: "The Beckham Law and autónomos: who can use it, and who cannot",
  description:
    "Spain's special regime for people who move here taxes income at 24% up to 600,000 EUR. Most self-employed people cannot use it. The four routes that do accept self-employed income, and the six-month deadline.",
  intro:
    "The Beckham Law is the nickname of a special income tax regime for people who move to Spain. Its official name is the regime for workers, professionals, entrepreneurs and investors posted to Spain. It is often sold as a flat 24% tax for newcomers. The short answer for most autónomos is no: an ordinary freelance activity run from Spain is not one of the ways in. This guide says who qualifies, so you can check before paying anyone to apply.",
  sections: [
    {
      heading: "What the regime does",
      paragraphs: [
        "If it applies to you, the part of your taxable income made of work and qualifying activity income is taxed at 24% up to 600,000 EUR, and at 47% above. In exchange, you are taxed only on income treated as earned in Spain, much like a non-resident.",
        "It lasts for the tax year in which you become resident in Spain and the five following years.",
        "You file a special income tax return, Modelo 151, instead of the usual Renta return.",
      ],
    },
    {
      heading: "The two conditions everyone must meet",
      paragraphs: [
        "You must not have been tax resident in Spain in any of the five tax years before the move.",
        "And the move must happen for one of the reasons listed in the law. The list is closed: if your reason is not on it, the regime does not apply, however low your income or however international your clients.",
      ],
    },
    {
      heading: "The reasons that let you in",
      paragraphs: [
        "An employment contract: you are hired by a Spanish employer, or posted by a foreign one with a posting letter. This also covers employees who work remotely from Spain for a foreign employer.",
        "Becoming a director of a company, with special rules for holding companies.",
        "An entrepreneurial activity: an economic activity in Spain that has been qualified as entrepreneurial under the procedure of article 70 of Law 14/2013. In practice, the activity has to be innovative and/or of special economic interest for Spain, and ENISA issues a favourable report on it.",
        "Highly qualified professional services to start-ups (empresas emergentes in the sense of Law 28/2022), or training, research, development and innovation work that brings in more than 40% of your total business, professional and employment income.",
      ],
    },
    {
      heading: "Why most autónomos do not qualify",
      paragraphs: [
        "Being self-employed is not on the list by itself. A designer, consultant or developer who registers as autónomo and invoices clients from Spain usually does not meet any of the reasons above: there is no employment contract, no directorship, no ENISA report and no start-up client.",
        "The international teleworker visa does not change this. The tax regime accepts remote work done as an employee; a self-employed teleworker gets the right to live and work in Spain, not the 24% rate.",
        "Starting a self-employed activity while on the regime can also end it: earning business income through a permanent establishment in Spain excludes you, except in the entrepreneurial and highly qualified routes.",
      ],
    },
    {
      heading: "If you do qualify: the deadline",
      paragraphs: [
        "You opt in with Modelo 149, together with the documents for your route (employment contract or posting letter, proof of remote work, the ENISA report, and so on).",
        "The deadline is six months from the start date of your activity in your Spanish Social Security registration. It cannot be extended: miss it and the regime is closed for that move.",
        "Your spouse and children under 25 can also opt in, on conditions, within six months of their own arrival or within your deadline if that is later.",
      ],
    },
    {
      heading: "How NEVIO helps",
      paragraphs: [
        "If you are an autónomo on the normal regime, NEVIO estimates your quarterly Modelo 130 and Modelo 303 and how much to set aside, with each figure linked to its rule. It does not prepare Modelo 149 or Modelo 151.",
      ],
    },
  ],
  limits: [
    "This guide covers who can enter the regime. Your actual tax under it depends on your other income, the treaty with your previous country and the exact wording of your documents: check your case with a tax adviser before you file Modelo 149.",
    "Investors and the special rules for holding companies are not covered.",
    "Residence and work permits are a separate question, decided under immigration law.",
  ],
  sources: [
    {
      title: "Régimen especial impatriados, art. 93 Ley IRPF (Manual de Tributación de No Residentes)",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-tributacion-no-residentes/regimenes-opcionales/regimen-especial-impatriados.html",
      consultedOn: "2026-12-10",
    },
    {
      title: "Régimen fiscal especial aplicable a los trabajadores desplazados: escala 24% y 47% (Manual práctico de Renta 2025)",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/en_gb/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c15-calculo-impuesto-determinacion-cuotas-integras/regimen-fiscal-especial-aplicable-trabajadores.html",
      consultedOn: "2026-12-10",
    },
    {
      title: "Modelo 149: instrucciones para cumplimentar la comunicación",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/eu_es/todas-gestiones/impuestos-tasas/impuesto-sobre-renta-personas-fisicas/modelo-149-irpf-comunicacion-opcion-exclusion_/instrucciones-cumplimentar-comunicacion.html",
      consultedOn: "2026-12-10",
    },
    {
      title: "Calendario del contribuyente 2026: modelos no periódicos de IRPF (plazo del modelo 149)",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/calendario-contribuyente/calendario-contribuyente-2026/informacion-sobre-presentacion-modelos-no-periodicos/impuesto-sobre-renta-personas-fisicas.html",
      consultedOn: "2026-12-10",
    },
    {
      title: "Emprendedores, arts. 68 a 70 Ley 14/2013 (informe de ENISA)",
      publisher: "Ministerio de Inclusión, Seguridad Social y Migraciones",
      url: "https://www.inclusion.gob.es/web/unidadgrandesempresas/emprendedores",
      consultedOn: "2026-12-10",
    },
  ],
  tool: { href: "/calculadoras/cuanto-apartar", label: "See how much to set aside on the normal regime" },
};
