import { describe, expect, it } from "vitest";
import { haciendaView, type CrossInvoice } from "@/features/taxes/hacienda-view";

const invoice = (client: string, baseMinor: number, extra: Partial<CrossInvoice> = {}): CrossInvoice => ({
  client,
  clientTaxId: client,
  issueDate: "2026-05-10",
  baseMinor,
  vatMinor: Math.round(baseMinor * 0.21),
  withholdingMinor: 0,
  intraEu: false,
  ...extra,
});

describe("haciendaView", () => {
  it("names the return through which each client reports you", () => {
    const view = haciendaView({
      year: 2026,
      invoices: [
        invoice("A", 100_000, { withholdingMinor: 15_000 }),
        invoice("B", 300_000),
        invoice("C", 100_000),
        invoice("D", 500_000, { vatMinor: 0, intraEu: true }),
        invoice("E", 900_000, { issueDate: "2025-12-30" }),
      ],
      ownIncomeMinor: 1_000_000,
      ownWithholdingsMinor: 15_000,
      expensesWithoutDocument: 0,
    });
    expect(Object.fromEntries(view.clients.map((c) => [c.client, c.channel]))).toEqual({ A: "190", B: "347", C: null, D: "349" });
    expect(view.reportedIncomeMinor).toBe(900_000);
    expect(view.reportedWithholdingsMinor).toBe(15_000);
    expect(view.checks.map((c) => c.id)).toEqual(["intraEu"]);
  });

  it("adds a client's invoices before comparing with the 347 threshold", () => {
    const view = haciendaView({ year: 2026, invoices: [invoice("B", 150_000), invoice("B", 150_000)], ownIncomeMinor: null, ownWithholdingsMinor: null, expensesWithoutDocument: 0 });
    expect(view.clients).toHaveLength(1);
    expect(view.clients[0].channel).toBe("347");
    expect(view.checks).toEqual([]);
  });

  it("stops when your income is below what clients report, and flags the other gaps", () => {
    const view = haciendaView({ year: 2026, invoices: [invoice("A", 400_000, { withholdingMinor: 60_000 })], ownIncomeMinor: 300_000, ownWithholdingsMinor: 30_000, expensesWithoutDocument: 3 });
    expect(view.checks.map((c) => [c.id, c.level])).toEqual([
      ["incomeBelowReported", "stop"],
      ["withholdingGap", "look"],
      ["withoutDocument", "look"],
    ]);
  });
});
