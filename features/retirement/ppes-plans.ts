import type { RuleSource } from "@/features/taxes/rules/types";

/**
 * Simplified employment plans for the self-employed (PPES), as their figures were published. A
 * neutral list: alphabetical, no ranking, no payment from any manager. The figures move, so each
 * screen says when they were checked and sends the reader to the manager's own page.
 */
export type PpesPlan = {
  name: string;
  manager: string;
  /** Share of equities, in the reader's language. */
  equity: { en: string; es: string };
  /** Yearly costs (management and depositary), in hundredths of a percent. 0,40% is 40. */
  costHundredths: number;
  url: string;
};

export const ppesCheckedOn = "2026-12-05";

export const ppesSources: readonly RuleSource[] = [
  {
    title: "Planes de pensiones para autónomos 2026: los 50, comparados",
    publisher: "Finect",
    url: "https://www.finect.com/usuario/Kaloxa/articulos/mejores-planes-de-pensiones-para-autonomos-en-2026",
    consultedOn: ppesCheckedOn,
  },
  {
    title: "Plan de pensiones autónomos 2026: PPES y mejores planes",
    publisher: "Roams",
    url: "https://roams.es/finanzas/planes-pensiones/autonomos/",
    consultedOn: ppesCheckedOn,
  },
];

export const ppesPlans: readonly PpesPlan[] = [
  { name: "Cobas Autónomos", manager: "Cobas", equity: { en: "World equities, active management", es: "Bolsa mundial, gestión activa" }, costHundredths: 105, url: "https://www.cobasam.com" },
  { name: "Cobas Autónomos Renta", manager: "Cobas", equity: { en: "Fixed income, up to 15% equities", es: "Renta fija, hasta un 15% en bolsa" }, costHundredths: 80, url: "https://www.cobasam.com" },
  { name: "Indexa Empleo Autónomos", manager: "Indexa Capital (Caser)", equity: { en: "Index funds, 80% to 40% equities by age", es: "Indexado, del 80% al 40% en bolsa según la edad" }, costHundredths: 40, url: "https://indexacapital.com" },
  { name: "Indexa Empleo Autónomos 100% Acciones", manager: "Indexa Capital (Caser)", equity: { en: "Index funds, 100% equities", es: "Indexado, 100% bolsa" }, costHundredths: 40, url: "https://indexacapital.com" },
  { name: "Renta 4 Autónomos RF", manager: "Renta 4", equity: { en: "Fixed income", es: "Renta fija" }, costHundredths: 60, url: "https://www.r4.com" },
  { name: "Renta 4 Autónomos RFM", manager: "Renta 4", equity: { en: "Mixed fixed income, under 30% equities", es: "Renta fija mixta, menos del 30% en bolsa" }, costHundredths: 80, url: "https://www.r4.com" },
  { name: "Renta 4 Autónomos RV", manager: "Renta 4", equity: { en: "World equities", es: "Bolsa mundial" }, costHundredths: 105, url: "https://www.r4.com" },
];

/**
 * A personal invitation link to a provider's investment funds, never to a pension plan: the law
 * forbids incentives to take out a pension plan. Null keeps the card hidden.
 */
export const fundsInvite: { provider: string; url: string; benefit: { en: string; es: string } } | null = null;
