import { describe, expect, it } from "vitest";
import { retaBrackets2026, retaBracketsRegistry, retaBracketsSubject } from "@/features/taxes/rules/es/reta-brackets";
import { retaNetIncome2026, retaNetIncomeRegistry, retaNetIncomeSubject } from "@/features/taxes/rules/es/reta-net-income";
import { retaRates2026, retaRatesRegistry, retaRatesSubject } from "@/features/taxes/rules/es/reta-rates";

const consultedOn = "2026-12-02";

describe("RETA 2026 rules", () => {
  it("copies the 15 official brackets, including the strict edges", () => {
    expect(retaBrackets2026).toMatchObject({
      id: "es.reta.brackets.2026",
      jurisdiction: "ES",
      subject: retaBracketsSubject,
      version: consultedOn,
      validFrom: "2026-01-01",
      validTo: "2026-12-31",
      status: "reviewed",
    });
    expect(retaBrackets2026.pendingLegalBasis).toBeUndefined();
    expect(retaBrackets2026.value.brackets).toEqual([
      { table: "reduced", bracket: 1, income: { kind: "up-to", minor: 67_000 }, minimumBaseMinor: 65_359, maximumBaseMinor: 71_894 },
      {
        table: "reduced",
        bracket: 2,
        income: { kind: "over-up-to", overMinor: 67_000, upToMinor: 90_000 },
        minimumBaseMinor: 71_895,
        maximumBaseMinor: 90_000,
      },
      {
        table: "reduced",
        bracket: 3,
        income: { kind: "over-under", overMinor: 90_000, underMinor: 116_670 },
        minimumBaseMinor: 84_967,
        maximumBaseMinor: 116_670,
      },
      {
        table: "general",
        bracket: 1,
        income: { kind: "from-up-to", fromMinor: 116_670, upToMinor: 130_000 },
        minimumBaseMinor: 95_098,
        maximumBaseMinor: 130_000,
      },
      {
        table: "general",
        bracket: 2,
        income: { kind: "over-up-to", overMinor: 130_000, upToMinor: 150_000 },
        minimumBaseMinor: 96_078,
        maximumBaseMinor: 150_000,
      },
      {
        table: "general",
        bracket: 3,
        income: { kind: "over-up-to", overMinor: 150_000, upToMinor: 170_000 },
        minimumBaseMinor: 96_078,
        maximumBaseMinor: 170_000,
      },
      {
        table: "general",
        bracket: 4,
        income: { kind: "over-up-to", overMinor: 170_000, upToMinor: 185_000 },
        minimumBaseMinor: 114_379,
        maximumBaseMinor: 185_000,
      },
      {
        table: "general",
        bracket: 5,
        income: { kind: "over-up-to", overMinor: 185_000, upToMinor: 203_000 },
        minimumBaseMinor: 120_915,
        maximumBaseMinor: 203_000,
      },
      {
        table: "general",
        bracket: 6,
        income: { kind: "over-up-to", overMinor: 203_000, upToMinor: 233_000 },
        minimumBaseMinor: 127_451,
        maximumBaseMinor: 233_000,
      },
      {
        table: "general",
        bracket: 7,
        income: { kind: "over-up-to", overMinor: 233_000, upToMinor: 276_000 },
        minimumBaseMinor: 135_621,
        maximumBaseMinor: 276_000,
      },
      {
        table: "general",
        bracket: 8,
        income: { kind: "over-up-to", overMinor: 276_000, upToMinor: 319_000 },
        minimumBaseMinor: 143_791,
        maximumBaseMinor: 319_000,
      },
      {
        table: "general",
        bracket: 9,
        income: { kind: "over-up-to", overMinor: 319_000, upToMinor: 362_000 },
        minimumBaseMinor: 151_961,
        maximumBaseMinor: 362_000,
      },
      {
        table: "general",
        bracket: 10,
        income: { kind: "over-up-to", overMinor: 362_000, upToMinor: 405_000 },
        minimumBaseMinor: 160_131,
        maximumBaseMinor: 405_000,
      },
      {
        table: "general",
        bracket: 11,
        income: { kind: "over-up-to", overMinor: 405_000, upToMinor: 600_000 },
        minimumBaseMinor: 173_203,
        maximumBaseMinor: 510_120,
      },
      { table: "general", bracket: 12, income: { kind: "over", overMinor: 600_000 }, minimumBaseMinor: 192_810, maximumBaseMinor: 510_120 },
    ]);
    expect(retaBracketsRegistry.rules).toHaveLength(1);
    expect(retaBracketsRegistry.applicable(retaBracketsSubject, "2026-12-31")?.id).toBe("es.reta.brackets.2026");
    expect(retaBracketsRegistry.applicable(retaBracketsSubject, "2027-01-01")).toBeNull();
  });

  it("stores the five 2026 rates separately and does not store their total", () => {
    expect(retaRates2026).toMatchObject({
      id: "es.reta.rates.2026",
      status: "reviewed",
      validFrom: "2026-01-01",
      validTo: "2026-12-31",
      version: consultedOn,
    });
    expect(retaRates2026.value).toEqual({
      commonContingenciesHundredths: 2_830,
      professionalContingenciesHundredths: 130,
      cessationOfActivityHundredths: 90,
      vocationalTrainingHundredths: 10,
      intergenerationalEquityHundredths: 90,
    });
    expect(retaRates2026.value).not.toHaveProperty("total");
    expect(retaRatesRegistry.rules).toHaveLength(1);
    expect(retaRatesRegistry.applicable(retaRatesSubject, "2027-01-01")).toBeNull();
    for (const source of retaRates2026.sources) {
      expect(source.consultedOn).toBe(consultedOn);
      expect(["BOE", "Seguridad Social"]).toContain(source.publisher);
    }
  });

  it("deducts 7%, or 3% for a company partner, after contributions are added back", () => {
    expect(retaNetIncome2026.value).toEqual({
      standardDeductionPercent: 7,
      companyPartnerDeductionPercent: 3,
      months: 12,
    });
    expect(retaNetIncome2026.status).toBe("reviewed");
    expect(retaNetIncome2026.validTo).toBe("2026-12-31");
    expect(retaNetIncomeRegistry.rules).toHaveLength(1);
    expect(retaNetIncomeRegistry.applicable(retaNetIncomeSubject, "2027-01-01")).toBeNull();
  });
});
