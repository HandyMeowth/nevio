import { describe, expect, it } from "vitest";
import { relevantFilingModels } from "@/features/reminders/relevance";

describe("relevant filing models", () => {
  it("lists 130 and 303 for everyone", () => {
    expect(relevantFilingModels({ businessRows: [], invoices: [] })).toEqual(["130", "303"]);
  });

  it("adds 111, 115 and 349 from what the activity does", () => {
    expect(
      relevantFilingModels({
        businessRows: [
          { category: "rent", amountMinor: -60000 },
          { category: "professional_services", amountMinor: -30000 },
        ],
        invoices: [{ clientCountry: "FR", lines: [{ vatTreatment: "no_vat" }] }],
      }),
    ).toEqual(["111", "115", "130", "303", "349"]);
  });

  it("ignores income in those categories and EU clients charged Spanish VAT", () => {
    expect(
      relevantFilingModels({ businessRows: [{ category: "rent", amountMinor: 60000 }], invoices: [{ clientCountry: "DE", lines: [{ vatTreatment: "rate_21" }] }] }),
    ).toEqual(["130", "303"]);
  });
});
