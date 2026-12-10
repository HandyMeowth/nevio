import { describe, expect, it } from "vitest";
import { communities } from "@/features/taxes/communities";
import { creditCategories, creditFigure, creditLines, creditsWithFigureMinor, type CreditFacts } from "@/features/taxes/regional-credits";
import { ruleCatalog } from "@/features/taxes/rules/catalog";
import { regionalCreditRules2026, regionalCredits2026, regionalCreditsOn } from "@/features/taxes/rules/es/regional-credits";
import { regionalCreditsCt2026 } from "@/features/taxes/rules/es/regional-credits/ct";
import { regionalCreditsText } from "@/lib/i18n/regional-credits";

const nothing: CreditFacts = { age: null, homeRentMinor: 0, newborns: 0, netBaseMinor: null, communityQuotaMinor: null };
const ct = (id: string) => {
  const credit = regionalCreditsCt2026.value.credits.find((item) => item.id === id);
  if (!credit) throw new Error(id);
  return credit;
};

describe("regional credits, every community's list", () => {
  it("has a well-formed list: unique ids, both languages, an official page for each credit", () => {
    for (const rule of regionalCreditRules2026) {
      const { credits, folderUrl, community } = rule.value;
      expect(communities.some((item) => item.id === community)).toBe(true);
      expect(regionalCredits2026[community]).toBe(rule);
      expect(folderUrl.startsWith("https://sede.agenciatributaria.gob.es/")).toBe(true);
      expect(new Set(credits.map((credit) => credit.id)).size).toBe(credits.length);
      expect(new Set(credits.map((credit) => credit.page)).size).toBe(credits.length);
      expect(rule.sources.every((source) => source.publisher === "Agencia Tributaria")).toBe(true);
      for (const credit of credits) {
        expect(credit.id.startsWith(`${community.toLowerCase()}.`), credit.id).toBe(true);
        expect(creditCategories).toContain(credit.category);
        expect(credit.page).toMatch(/^[a-z0-9-]+$/);
        for (const locale of ["es", "en"] as const) {
          expect(credit.title[locale].trim(), credit.id).not.toBe("");
          expect(credit.who[locale].trim(), credit.id).not.toBe("");
          const how = regionalCreditsText[locale].how(credit.amount, (minor) => `${minor / 100} EUR`);
          expect(how.endsWith("."), credit.id).toBe(true);
          expect(how, credit.id).not.toContain("undefined");
        }
      }
    }
  });

  it("is in the public catalog, flagged as the 2025 amounts until the 2026 manual is out", () => {
    const rule = ruleCatalog().find((item) => item.id === "es.irpf.regional-credits.ct.2026");
    expect(rule?.topic).toBe("income-tax");
    expect(rule?.pendingLegalBasis?.recheckOn).toBe("2027-03-31");
  });

  it("lists nothing outside the rule's year or for a community without a list", () => {
    expect(regionalCreditsOn("CT", "2026-12-31")).toBe(regionalCreditsCt2026);
    expect(regionalCreditsOn("CT", "2027-01-01")).toBeNull();
    expect(regionalCreditsOn("CT", "2025-12-31")).toBeNull();
    expect(regionalCreditsOn(null, "2026-12-31")).toBeNull();
  });
});

describe("Cataluña, the 2025 manual", () => {
  it("has the thirteen credits of the official page", () => {
    expect(regionalCreditsCt2026.value.credits).toHaveLength(13);
  });

  it("works out the rent credit: 10 % up to 500 EUR, at 35 or under, with a base limit of 30,000 EUR", () => {
    const rent = ct("ct.rent");
    expect(creditFigure(rent, { ...nothing, age: 30, homeRentMinor: 300_000 })).toEqual({ status: "amount", amountMinor: 30_000 });
    expect(creditFigure(rent, { ...nothing, age: 35, homeRentMinor: 1_200_000 })).toEqual({ status: "amount", amountMinor: 50_000 });
    // Past 35 another route (unemployment, disability, widowhood) may apply: a figure to check, never an amount.
    expect(creditFigure(rent, { ...nothing, age: 36, homeRentMinor: 1_200_000 })).toEqual({ status: "check", upToMinor: 50_000 });
    expect(creditFigure(rent, { ...nothing, age: null, homeRentMinor: 1_200_000 })).toEqual({ status: "check", upToMinor: 50_000 });
    expect(creditFigure(rent, { ...nothing, age: 30 })).toEqual({ status: "check", upToMinor: 50_000 });
    expect(creditFigure(rent, { ...nothing, age: 30, homeRentMinor: 1_200_000, netBaseMinor: 3_000_000 })).toEqual({ status: "amount", amountMinor: 50_000 });
    expect(creditFigure(rent, { ...nothing, age: 30, homeRentMinor: 1_200_000, netBaseMinor: 3_000_001 })).toEqual({ status: "excluded", reason: "net-base" });
  });

  it("gives 150 EUR per child born in the year, and asks to check when NEVIO sees none", () => {
    expect(creditFigure(ct("ct.birth"), { ...nothing, newborns: 2 })).toEqual({ status: "amount", amountMinor: 30_000 });
    expect(creditFigure(ct("ct.birth"), nothing)).toEqual({ status: "check", upToMinor: 15_000 });
    expect(creditFigure(ct("ct.widowed"), { ...nothing, newborns: 2 })).toEqual({ status: "check", upToMinor: 15_000 });
  });

  it("never puts an amount on a credit whose figure the person has to bring", () => {
    const rich: CreditFacts = { age: 30, homeRentMinor: 1_200_000, newborns: 1, netBaseMinor: 2_000_000, communityQuotaMinor: 200_000 };
    expect(creditFigure(ct("ct.home-renovation"), rich)).toEqual({ status: "check", upToMinor: 13_560 });
    expect(creditFigure(ct("ct.donations-language"), rich)).toEqual({ status: "check", upToMinor: 20_000 });
    expect(creditFigure(ct("ct.donations-environment"), rich)).toEqual({ status: "check", upToMinor: 10_000 });
    expect(creditFigure(ct("ct.donations-research"), nothing)).toEqual({ status: "check", upToMinor: null });
    expect(creditFigure(ct("ct.angel-investor"), rich)).toEqual({ status: "check", upToMinor: 1_200_000 });
    expect(creditFigure(ct("ct.cooperatives"), rich)).toEqual({ status: "check", upToMinor: 300_000 });
    expect(creditFigure(ct("ct.study-loan-interest"), rich)).toEqual({ status: "check", upToMinor: null });
    expect(creditFigure(ct("ct.several-payers"), rich)).toEqual({ status: "check", upToMinor: null });
    // The rent of victims of gender-based violence is never read from the movements.
    expect(creditFigure(ct("ct.rent-gender-violence"), rich)).toEqual({ status: "check", upToMinor: 100_000 });
  });

  it("orders the list with the worked-out credits first and sums only those", () => {
    const lines = creditLines(regionalCreditsCt2026.value, { ...nothing, age: 30, homeRentMinor: 1_200_000, newborns: 1 }, "2026-12-10");
    expect(lines).toHaveLength(13);
    expect(lines.slice(0, 2).map((line) => line.credit.id)).toEqual(["ct.birth", "ct.rent"]);
    expect(creditsWithFigureMinor(lines)).toBe(65_000);
    expect(lines[0]?.source.url).toBe(
      "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-cataluna/nacimiento-adopcion-hijo-hija-acogimiento-familiar.html",
    );
    const over = creditLines(regionalCreditsCt2026.value, { ...nothing, age: 30, homeRentMinor: 1_200_000, netBaseMinor: 4_000_000 }, "2026-12-10");
    expect(over.slice(-2).map((line) => line.figure.status)).toEqual(["excluded", "excluded"]);
  });
});
