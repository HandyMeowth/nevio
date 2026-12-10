import type { RuleTopic } from "@/features/taxes/rules/catalog";
import type { RuleStatus } from "@/features/taxes/rules/types";
import type { UiLocale } from "@/lib/i18n/locale";

export type RulesText = {
  eyebrow: string;
  title: string;
  intro: string;
  howTitle: string;
  how: readonly string[];
  changesTitle: string;
  changesIntro: string;
  changesEffect: string;
  topics: Record<RuleTopic, string>;
  /** Keyed by the rule subject. A test checks that every subject in the catalog has a name. */
  subjects: Record<string, string>;
  status: Record<RuleStatus, string>;
  validity: (from: string, to: string | null) => string;
  checked: (date: string) => string;
  sources: string;
  scope: string;
  pending: (reason: string, date: string) => string;
  checksTitle: string;
  checksIntro: string;
  checkLine: (date: string, count: number) => string;
  cta: string;
};

export const rulesText: Record<UiLocale, RulesText> = {
  en: {
    eyebrow: "Rules",
    title: "The rules behind every NEVIO figure",
    intro: "Each number NEVIO shows comes from a rule listed here, with its official source, the period it covers and the day it was last checked.",
    changesTitle: "Recent changes",
    changesIntro: "What changed in the rules NEVIO uses, newest first, with its official source.",
    changesEffect: "What NEVIO did",
    howTitle: "How NEVIO keeps them",
    how: [
      "Only the Agencia Tributaria, the Seguridad Social and the BOE count as sources.",
      "A rule has a start date and an end date. A figure for a period uses the rule in force in that period.",
      "A rule marked as draft is never used in a calculation.",
      "NEVIO estimates. It files nothing and gives no tax advice.",
    ],
    topics: { vat: "VAT (IVA)", "income-tax": "Income tax (IRPF)", contributions: "Self-employed contributions (RETA)", deadlines: "Filing deadlines" },
    subjects: {
      "vat.rates": "VAT rates",
      "modelo-303.general-regime": "Modelo 303, general regime",
      "vat.deduction-checks": "Limits on deducting VAT paid",
      "modelo-130.percentage": "Modelo 130, instalment percentage",
      "modelo-130.low-income-reduction": "Modelo 130, reduction for low income",
      "simplified-direct-estimation.flat-expenses": "Simplified direct estimation, flat expenses",
      "irpf.professional-withholding": "Income tax withheld on professional invoices",
      "irpf.annual-return": "Yearly income tax return, who must file",
      "irpf.scale.state": "Income tax, the state scale of the general base",
      "irpf.scale.community": "Income tax, a community's scale of the general base",
      "irpf.allowance": "Income tax, the personal and family allowance",
      "irpf.regional-credits": "Income tax, a community's own credits",
      "irpf.scale.savings": "Income tax, the scale of the savings base",
      "reta.brackets": "Contribution brackets by net income",
      "reta.rates": "Contribution rates",
      "irpf.pension-plan-limits": "Pension plan contribution limits",
      "irpf.employment-income": "Net employment income and its reduction",
      "irpf.employment-deduction": "Deduction for low employment income",
      "irpf.filing-obligation": "Who has to file the income tax return",
      "irpf.tax-credits": "Tax credits and the joint return",
      "irpf.rental-income": "Rental income",
      "ss.retirement-pension": "Retirement pension",
      "irpf.new-activity-reduction": "Reduction for a new activity",
      "reta.net-income": "Net income used for the bracket",
      "reta.reduced-contribution": "Reduced contribution for new registrations",
      "reta.multi-activity-refund": "Refund when you are also an employee",
      "modelo-111.quarterly-filing-window": "Modelo 111, quarterly filing window",
      "modelo-115.quarterly-filing-window": "Modelo 115, quarterly filing window",
      "modelo-349.quarterly-filing-window": "Modelo 349, quarterly filing window",
      "modelo-130.quarterly-filing-window": "Modelo 130, quarterly filing window",
      "modelo-131.quarterly-filing-window": "Modelo 131, quarterly filing window",
      "modelo-303.quarterly-filing-window": "Modelo 303, quarterly filing window",
      "vat.recargo-equivalencia.filing": "Equivalence surcharge, no quarterly Modelo 303",
    },
    status: { draft: "Draft, not used", reviewed: "Reviewed", active: "In force", superseded: "Replaced" },
    validity: (from, to) => (to ? `Applies from ${from} to ${to}` : `Applies from ${from}`),
    checked: (date) => `Last checked on ${date}`,
    sources: "Official sources",
    scope: "What the rule covers, and what it leaves out",
    pending: (reason, date) => `Waiting for the legal text: ${reason} To check again on ${date}.`,
    checksTitle: "Check log",
    checksIntro: "The days on which the rules were checked against their sources, newest first.",
    checkLine: (date, count) => `${date}: ${count} ${count === 1 ? "rule" : "rules"} checked`,
    cta: "Try the free calculators",
  },
  es: {
    eyebrow: "Reglas",
    title: "Las reglas detrás de cada cifra de NEVIO",
    intro: "Cada número que muestra NEVIO sale de una regla de esta lista, con su fuente oficial, el periodo que cubre y el día en que se revisó por última vez.",
    changesTitle: "Cambios recientes",
    changesIntro: "Lo que ha cambiado en las reglas que usa NEVIO, lo más reciente primero, con su fuente oficial.",
    changesEffect: "Qué ha hecho NEVIO",
    howTitle: "Cómo las mantiene NEVIO",
    how: [
      "Solo cuentan como fuente la Agencia Tributaria, la Seguridad Social y el BOE.",
      "Una regla tiene fecha de inicio y de fin. La cifra de un periodo usa la regla vigente en ese periodo.",
      "Una regla marcada como borrador nunca se usa en un cálculo.",
      "NEVIO estima. No presenta nada y no da asesoramiento fiscal.",
    ],
    topics: { vat: "IVA", "income-tax": "IRPF", contributions: "Cuota de autónomos (RETA)", deadlines: "Plazos de presentación" },
    subjects: {
      "vat.rates": "Tipos de IVA",
      "modelo-303.general-regime": "Modelo 303, régimen general",
      "vat.deduction-checks": "Límites a la deducción del IVA soportado",
      "modelo-130.percentage": "Modelo 130, porcentaje del pago fraccionado",
      "modelo-130.low-income-reduction": "Modelo 130, reducción por rendimientos bajos",
      "simplified-direct-estimation.flat-expenses": "Estimación directa simplificada, gastos a tanto alzado",
      "irpf.professional-withholding": "Retención de IRPF en facturas de profesionales",
      "irpf.annual-return": "Declaración anual de la Renta, quién debe presentarla",
      "irpf.scale.state": "IRPF, escala estatal de la base general",
      "irpf.scale.community": "IRPF, escala autonómica de la base general",
      "irpf.allowance": "IRPF, mínimo personal y familiar",
      "irpf.regional-credits": "IRPF, deducciones propias de una comunidad",
      "irpf.scale.savings": "IRPF, escala de la base del ahorro",
      "reta.brackets": "Tramos de cotización por rendimientos netos",
      "reta.rates": "Tipos de cotización",
      "irpf.pension-plan-limits": "Límites de aportación a planes de pensiones",
      "irpf.employment-income": "Rendimiento neto del trabajo y su reducción",
      "irpf.employment-deduction": "Deducción por obtención de rendimientos del trabajo",
      "irpf.filing-obligation": "Quién está obligado a declarar la renta",
      "irpf.tax-credits": "Deducciones y declaración conjunta",
      "irpf.rental-income": "Rendimientos del alquiler",
      "ss.retirement-pension": "Pensión de jubilación",
      "irpf.new-activity-reduction": "Reducción por inicio de actividad",
      "reta.net-income": "Rendimiento neto que determina el tramo",
      "reta.reduced-contribution": "Cuota reducida para nuevas altas",
      "reta.multi-activity-refund": "Reintegro por pluriactividad",
      "modelo-111.quarterly-filing-window": "Modelo 111, plazo trimestral de presentación",
      "modelo-115.quarterly-filing-window": "Modelo 115, plazo trimestral de presentación",
      "modelo-349.quarterly-filing-window": "Modelo 349, plazo trimestral de presentación",
      "modelo-130.quarterly-filing-window": "Modelo 130, plazo trimestral de presentación",
      "modelo-131.quarterly-filing-window": "Modelo 131, plazo trimestral de presentación",
      "modelo-303.quarterly-filing-window": "Modelo 303, plazo trimestral de presentación",
      "vat.recargo-equivalencia.filing": "Recargo de equivalencia, sin Modelo 303 trimestral",
    },
    status: { draft: "Borrador, no se usa", reviewed: "Revisada", active: "En vigor", superseded: "Sustituida" },
    validity: (from, to) => (to ? `Se aplica del ${from} al ${to}` : `Se aplica desde el ${from}`),
    checked: (date) => `Última revisión: ${date}`,
    sources: "Fuentes oficiales",
    scope: "Qué cubre la regla y qué deja fuera",
    pending: (reason, date) => `A la espera del texto legal: ${reason} Se vuelve a revisar el ${date}.`,
    checksTitle: "Registro de revisiones",
    checksIntro: "Los días en que las reglas se contrastaron con sus fuentes, del más reciente al más antiguo.",
    checkLine: (date, count) => `${date}: ${count} ${count === 1 ? "regla revisada" : "reglas revisadas"}`,
    cta: "Probar las calculadoras gratuitas",
  },
};
