import { describe, expect, it } from "vitest";
import { possibleSavingsMinor, savingsOpportunities, type SavingsInput } from "@/features/savings/opportunities";
import { regionalCreditsView, savingsWithRegionalList } from "@/features/savings/regional";

const suggestion = {
  incomeMinor: 3_000_000,
  expensesMinor: 500_000,
  withholdingsMinor: 0,
  contributionsMinor: 360_000,
  counts: { used: 30, missingDetails: 0, otherCurrency: 0, otherLabel: 0 },
};

const base: SavingsInput = {
  today: "2026-12-07",
  suggestion,
  community: "MD",
  simplifiedModality: true,
  salaried: false,
  registrationStartDate: "2020-03-01",
  businessRows: [
    { category: "telecom_software", amountMinor: -5_000, bookingDate: "2026-02-01" },
    { category: "social_contribution", amountMinor: -30_000, bookingDate: "2026-02-28" },
  ],
};

const byId = (input: SavingsInput) => Object.fromEntries(savingsOpportunities(input).map((item) => [item.id, item]));

describe("savings opportunities", () => {
  it("shows the flat item as applied in the simplified modality, with a positive saving", () => {
    const item = byId(base)["simplified-modality"];
    expect(item.status).toBe("applied");
    expect(item.savingMinor).toBeGreaterThan(0);
  });

  it("puts a figure on the pension plan and counts it in the total", () => {
    const all = savingsOpportunities(base);
    const plan = all.find((item) => item.id === "pension-plan");
    expect(plan?.savingMinor).toBeGreaterThan(0);
    expect(possibleSavingsMinor(all)).toBe(all.filter((item) => item.status !== "applied").reduce((sum, item) => sum + (item.savingMinor ?? 0), 0));
  });

  it("offers the new activity reduction and the reduced contribution only to recent registrations", () => {
    expect(byId(base)["new-activity-reduction"]).toBeUndefined();
    expect(byId(base)["reduced-contribution"]).toBeUndefined();
    const recent = byId({ ...base, registrationStartDate: "2026-03-10" });
    expect(recent["new-activity-reduction"].status).toBe("check");
    expect(recent["reduced-contribution"].status).toBe("check");
    expect(recent["reduced-contribution"].figures.endsOn).toBe("2027-03-10");
  });

  it("sees the reduced contribution as applied when the payments are about 80 EUR", () => {
    const rows = [{ category: "social_contribution", amountMinor: -8_000, bookingDate: "2026-04-30" }];
    expect(byId({ ...base, registrationStartDate: "2026-03-10", businessRows: rows })["reduced-contribution"].status).toBe("applied");
  });

  it("lists the usual expenses missing from the business movements", () => {
    expect(byId(base)["missing-expenses"].missingCategories).toEqual(["professional_services", "insurance", "energy"]);
  });

  it("mentions the multiple activity refund only to employees", () => {
    expect(byId(base)["multi-activity-refund"]).toBeUndefined();
    expect(byId({ ...base, salaried: true })["multi-activity-refund"].status).toBe("check");
  });

  it("returns no tax saving without business movements", () => {
    const items = savingsOpportunities({ ...base, suggestion: null, businessRows: [] });
    expect(items.every((item) => item.savingMinor === null || item.id === "reduced-contribution")).toBe(true);
  });

  it("offers no estimación directa saving to a módulos activity", () => {
    const recent = { ...base, registrationStartDate: "2026-03-10" };
    const modules = byId({ ...recent, taxRegime: "modules" });
    expect(modules["simplified-modality"]).toBeUndefined();
    expect(modules["new-activity-reduction"]).toBeUndefined();
    expect(modules["missing-expenses"]).toBeUndefined();
    expect(modules["pension-plan"]).toBeDefined();
    expect(modules["reduced-contribution"]).toBeDefined();
    for (const taxRegime of ["direct", "unknown", null, undefined] as const) {
      const items = byId({ ...recent, taxRegime });
      expect(items["simplified-modality"]).toBeDefined();
      expect(items["new-activity-reduction"]).toBeDefined();
      expect(items["missing-expenses"]).toBeDefined();
    }
  });

  it("keeps the VAT side of missing expenses for módulos in the general VAT regime only", () => {
    expect(byId({ ...base, taxRegime: "modules", vatRegime: "general" })["missing-expenses-vat"]).toBeDefined();
    for (const vatRegime of ["recargo_equivalencia", "simplificado", "agricultura", "other", "unknown", null] as const) {
      expect(byId({ ...base, taxRegime: "modules", vatRegime })["missing-expenses-vat"]).toBeUndefined();
    }
    expect(byId({ ...base, taxRegime: "direct", vatRegime: "general" })["missing-expenses-vat"]).toBeUndefined();
  });
});

describe("family tax credits", () => {
  const child = (birthYear: number) => ({ relation: "descendant" as const, birthYear, shared: false, disability: "none" as const, needsAssistance: false });
  it("shows the maternity credit for children under three, at most 1.200 EUR each", () => {
    const item = savingsOpportunities({ ...base, members: [child(2025), child(2018)] }).find((entry) => entry.id === "maternity");
    expect(item?.savingMinor).toBe(120_000);
  });
  it("counts a large family from three children, with 600 EUR for each child above the minimum", () => {
    const four = savingsOpportunities({ ...base, members: [child(2010), child(2012), child(2014), child(2016)] }).find((entry) => entry.id === "large-family");
    expect(four?.savingMinor).toBe(180_000);
  });
  it("drops the pointer to the official list, now that NEVIO lists the credits of every community", () => {
    // The pointer stays in the code for a year whose lists are not in yet.
    expect(savingsOpportunities({ ...base, community: "RI" }).some((entry) => entry.id === "regional-deductions")).toBe(false);
    expect(savingsOpportunities({ ...base, community: "CT" }).some((entry) => entry.id === "regional-deductions")).toBe(false);
    expect(savingsOpportunities({ ...base, community: null }).some((entry) => entry.id === "regional-deductions")).toBe(false);
  });
});

describe("regional rent credits of Valencia, Andalusia and Galicia", () => {
  const rentOf = (community: "VC" | "AN" | "GA", birthYear: number) =>
    savingsOpportunities({ ...base, suggestion: null, community, taxpayerBirthYear: birthYear, homeRentMinor: 900_000 }).find((entry) => entry.id === "regional-rent");
  it("gives Valencia 25% up to 950 EUR at 35 or under, 20% up to 800 EUR after", () => {
    expect(rentOf("VC", 1995)?.savingMinor).toBe(95_000);
    expect(rentOf("VC", 1980)?.savingMinor).toBe(80_000);
  });
  it("gives Andalusia 15% up to 1,200 EUR under 35", () => {
    expect(rentOf("AN", 1995)?.savingMinor).toBe(120_000);
    expect(rentOf("AN", 1980)).toBeUndefined();
  });
  it("gives Galicia 10% up to 300 EUR at 35 or under", () => {
    expect(rentOf("GA", 1995)?.savingMinor).toBe(30_000);
    expect(rentOf("GA", 1985)).toBeUndefined();
  });
});

describe("regional credits", () => {
  it("offers Madrid's 1.031 EUR to people under 35 who registered this year", () => {
    const items = savingsOpportunities({ ...base, community: "MD", taxpayerBirthYear: 1995, registrationStartDate: "2026-02-01" });
    expect(items.find((item) => item.id === "regional-self-employment")?.savingMinor).toBe(103_100);
    expect(savingsOpportunities({ ...base, community: "MD", taxpayerBirthYear: 1980, registrationStartDate: "2026-02-01" }).some((item) => item.id === "regional-self-employment")).toBe(false);
  });
  it("caps Catalonia's rent credit at 500 EUR", () => {
    const item = savingsOpportunities({ ...base, community: "CT", taxpayerBirthYear: 1995, homeRentMinor: 1_200_000 }).find((entry) => entry.id === "regional-rent");
    expect(item?.savingMinor).toBe(50_000);
  });
});

describe("one place for each regional credit", () => {
  const input: SavingsInput = { ...base, suggestion: null, community: "MD", taxpayerBirthYear: 1995, registrationStartDate: "2026-02-01", homeRentMinor: 900_000 };
  it("leaves the single cards out when the community's full list is on the screen, and counts the list's amounts once", () => {
    const cards = savingsOpportunities(input);
    expect(cards.some((item) => item.id === "regional-self-employment")).toBe(true);
    expect(cards.some((item) => item.id === "regional-rent")).toBe(true);
    const regional = regionalCreditsView(input);
    const merged = savingsWithRegionalList(cards, regional);
    expect(merged.opportunities.some((item) => item.id.startsWith("regional-"))).toBe(false);
    expect(merged.opportunities).toHaveLength(cards.filter((item) => !item.id.startsWith("regional-")).length);
    // Madrid: 1.031 EUR for the young person who registers, and the rent credit at its ceiling of 1.237,20 EUR.
    expect(merged.regionalMinor).toBe(103_100 + 123_720);
  });
  it("keeps the cards when there is no list for the year", () => {
    const cards = savingsOpportunities(input);
    const merged = savingsWithRegionalList(cards, null);
    expect(merged.opportunities).toEqual(cards);
    expect(merged.regionalMinor).toBe(0);
  });
});
