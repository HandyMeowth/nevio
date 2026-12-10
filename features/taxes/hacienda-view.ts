import type { RuleSource } from "@/features/taxes/rules/types";

/** An invoice you issued, as the cross-check reads it. */
export type CrossInvoice = {
  client: string;
  clientTaxId: string;
  issueDate: string;
  baseMinor: number;
  vatMinor: number;
  withholdingMinor: number;
  /** Issued without VAT to a business in another member state. */
  intraEu: boolean;
};

/** The return through which the tax agency hears about a client's payments to you. */
export type Channel = "190" | "349" | "347";

export type ClientView = {
  client: string;
  baseMinor: number;
  withholdingMinor: number;
  invoices: number;
  /** Null: under the yearly threshold and with no withholding, so nobody reports it. */
  channel: Channel | null;
};

export type HaciendaCheckId = "incomeBelowReported" | "withholdingGap" | "withoutDocument" | "intraEu";

export type HaciendaCheck = {
  id: HaciendaCheckId;
  /** stop: your figures say less than what others report. look: worth checking before you file. */
  level: "stop" | "look";
  figures: Record<string, number>;
};

export type HaciendaView = {
  year: number;
  clients: ClientView[];
  /** Income the tax agency receives from third parties, without VAT. */
  reportedIncomeMinor: number;
  reportedWithholdingsMinor: number;
  /** The same two figures in your own estimate. Null when NEVIO has none. */
  ownIncomeMinor: number | null;
  ownWithholdingsMinor: number | null;
  checks: HaciendaCheck[];
};

/** Operations with one person above this amount in a year, VAT included, go on Modelo 347. */
export const modelo347ThresholdMinor = 300_506;

export const haciendaViewSources: readonly RuleSource[] = [
  {
    title: "Modelo 347: declaración anual de operaciones con terceras personas",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/folleto-actividades-economicas/8-declaraciones-informativas/8_2-declaracion-anual-operaciones-terceros-347.html",
    consultedOn: "2026-12-10",
  },
  {
    title: "Obligados a presentar el Modelo 347",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/declaraciones-informativas/modelo-347-decla_____racion-anual-operaciones-personas_/obligados-presentar-modelo-347.html",
    consultedOn: "2026-12-10",
  },
];

export type HaciendaViewInput = {
  year: number;
  invoices: readonly CrossInvoice[];
  ownIncomeMinor: number | null;
  ownWithholdingsMinor: number | null;
  /** Expenses of the period whose VAT is deducted with no document attached. */
  expensesWithoutDocument: number;
};

/**
 * What the tax agency already hears about you from other people's returns, next to your own
 * figures. A client who withholds income tax reports you on Modelo 190; an EU client's purchases
 * are matched with your Modelo 349; any other client above 3.005,06 EUR a year, VAT included,
 * reports you on Modelo 347. Nothing is guessed: it only reads the invoices issued in NEVIO.
 */
export function haciendaView(input: HaciendaViewInput): HaciendaView {
  const byClient = new Map<string, { view: ClientView; grossMinor: number; intraEu: boolean }>();
  for (const invoice of input.invoices) {
    if (!invoice.issueDate.startsWith(`${input.year}-`)) continue;
    const key = invoice.clientTaxId.trim().toUpperCase() || invoice.client.trim().toLowerCase();
    const entry = byClient.get(key) ?? { view: { client: invoice.client, baseMinor: 0, withholdingMinor: 0, invoices: 0, channel: null }, grossMinor: 0, intraEu: false };
    entry.view.baseMinor += invoice.baseMinor;
    entry.view.withholdingMinor += invoice.withholdingMinor;
    entry.view.invoices += 1;
    entry.grossMinor += invoice.baseMinor + invoice.vatMinor;
    entry.intraEu = entry.intraEu || invoice.intraEu;
    byClient.set(key, entry);
  }
  const clients = [...byClient.values()]
    .map(({ view, grossMinor, intraEu }): ClientView => ({
      ...view,
      channel: view.withholdingMinor > 0 ? "190" : intraEu ? "349" : grossMinor > modelo347ThresholdMinor ? "347" : null,
    }))
    .sort((a, b) => b.baseMinor - a.baseMinor);

  const reported = clients.filter((client) => client.channel !== null);
  const reportedIncomeMinor = reported.reduce((sum, client) => sum + client.baseMinor, 0);
  const reportedWithholdingsMinor = clients.reduce((sum, client) => sum + client.withholdingMinor, 0);

  const checks: HaciendaCheck[] = [];
  if (input.ownIncomeMinor !== null && input.ownIncomeMinor < reportedIncomeMinor - 100) {
    checks.push({ id: "incomeBelowReported", level: "stop", figures: { reportedMinor: reportedIncomeMinor, ownMinor: input.ownIncomeMinor } });
  }
  if (input.ownWithholdingsMinor !== null && Math.abs(input.ownWithholdingsMinor - reportedWithholdingsMinor) > 100) {
    checks.push({ id: "withholdingGap", level: "look", figures: { reportedMinor: reportedWithholdingsMinor, ownMinor: input.ownWithholdingsMinor } });
  }
  if (input.expensesWithoutDocument > 0) {
    checks.push({ id: "withoutDocument", level: "look", figures: { count: input.expensesWithoutDocument } });
  }
  const eu = clients.filter((client) => client.channel === "349");
  if (eu.length > 0) {
    checks.push({ id: "intraEu", level: "look", figures: { clients: eu.length, baseMinor: eu.reduce((sum, client) => sum + client.baseMinor, 0) } });
  }
  return { year: input.year, clients, reportedIncomeMinor, reportedWithholdingsMinor, ownIncomeMinor: input.ownIncomeMinor, ownWithholdingsMinor: input.ownWithholdingsMinor, checks };
}
