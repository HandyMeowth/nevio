import { describe, expect, it } from "vitest";
import { summarizeYear } from "@/features/activity/monthly";
import { demoCategoryLines, demoDay, demoInvoices, demoMovements, demoQuarterRows } from "@/features/demo/sample";
import { estimateSetAside, setAsidePeriods } from "@/features/taxes/set-aside";

describe("demo data", () => {
  it("stays inside 2026", () => {
    expect(demoDay("2026-12-03")).toBe("2026-12-03");
    expect(demoDay("2027-02-01")).toBe("2026-12-31");
    expect(demoMovements("2026-03-15").every((row) => row.bookingDate <= "2026-03-15")).toBe(true);
  });

  it("gives the real estimates something to show", () => {
    const today = "2026-12-03";
    const rows = demoMovements(today);
    const business = rows.filter((row) => row.activityScope === "business");
    const periods = setAsidePeriods(today);
    if (!periods) {
      throw new Error("no period");
    }
    const estimate = estimateSetAside({
      today,
      quarterRows: business.filter((row) => row.bookingDate >= periods.quarterPeriod.from && row.bookingDate <= periods.quarterPeriod.to),
      yearRows: business,
    });
    expect(estimate?.missingDetails).toBe(0);
    // October and November receipts (the December one comes on the 5th): 5,600.00 invoiced, 1,176.00 VAT charged.
    expect(estimate?.detail.vatChargedMinor).toBe(117_600);
    expect(estimate?.vatMinor).toBeGreaterThan(0);
    expect(estimate?.totalMinor).toBeGreaterThan(0);
    const year = summarizeYear(rows, 2026)?.find((item) => item.currency === "EUR");
    expect(year?.total.incomeMinor).toBeGreaterThan(0);
  });
});

describe("demo rows of the quarter", () => {
  it("keeps only the movements of the quarter the demo shows", () => {
    const rows = demoQuarterRows("2026-12-04");
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      expect(row.bookingDate >= "2026-10-01").toBe(true);
      expect(row.description.length).toBeGreaterThan(0);
    }
  });
});

describe("demo invoices", () => {
  it("adds the VAT and takes the withholding off the payable amount", () => {
    const invoices = demoInvoices("2026-12-04");
    expect(invoices.length).toBeGreaterThan(0);
    for (const invoice of invoices) {
      expect(invoice.vatMinor).toBe(Math.round(invoice.baseMinor * 0.21));
      expect(invoice.totalMinor).toBe(invoice.baseMinor + invoice.vatMinor - invoice.withholdingMinor);
      expect(invoice.issuedOn <= "2026-12-04").toBe(true);
    }
  });
});

describe("demo category lines", () => {
  it("groups the movements by category, one line each", () => {
    const rows = demoMovements("2026-12-04");
    const lines = demoCategoryLines(rows);
    expect(lines.length).toBeGreaterThan(0);
    const categories = new Set(lines.map((line) => line.category));
    expect(categories.size).toBe(lines.length);
    for (const line of lines) {
      expect(line.currency).toBe("EUR");
      expect(line.movements).toBeGreaterThan(0);
    }
  });

  it("drops the movements that are not activity when asked for the business ones", () => {
    const rows = demoMovements("2026-12-04");
    const all = demoCategoryLines(rows);
    const onlyBusiness = demoCategoryLines(rows, { businessOnly: true });
    expect(onlyBusiness.length).toBeLessThan(all.length);
    const sum = (lines: readonly { total: string }[]) => lines.reduce((total, line) => total + Number(line.total), 0);
    // The net of every movement and the net of the activity rows cannot be the same number.
    expect(sum(onlyBusiness)).not.toBe(sum(all));
  });
});
