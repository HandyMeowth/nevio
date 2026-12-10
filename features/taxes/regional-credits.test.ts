import { describe, expect, it } from "vitest";
import { communities } from "@/features/taxes/communities";
import { creditCategories, creditFigure, creditLines, creditsWithFigureMinor, type CreditFacts } from "@/features/taxes/regional-credits";
import { ruleCatalog } from "@/features/taxes/rules/catalog";
import { regionalCreditRules2026, regionalCredits2026, regionalCreditsOn } from "@/features/taxes/rules/es/regional-credits";
import { regionalCreditsAn2026 } from "@/features/taxes/rules/es/regional-credits/an";
import { regionalCreditsAr2026 } from "@/features/taxes/rules/es/regional-credits/ar";
import { regionalCreditsAs2026 } from "@/features/taxes/rules/es/regional-credits/as";
import { regionalCreditsCb2026 } from "@/features/taxes/rules/es/regional-credits/cb";
import { regionalCreditsCl2026 } from "@/features/taxes/rules/es/regional-credits/cl";
import { regionalCreditsCm2026 } from "@/features/taxes/rules/es/regional-credits/cm";
import { regionalCreditsCn2026 } from "@/features/taxes/rules/es/regional-credits/cn";
import { regionalCreditsCt2026 } from "@/features/taxes/rules/es/regional-credits/ct";
import { regionalCreditsEx2026 } from "@/features/taxes/rules/es/regional-credits/ex";
import { regionalCreditsGa2026 } from "@/features/taxes/rules/es/regional-credits/ga";
import { regionalCreditsIb2026 } from "@/features/taxes/rules/es/regional-credits/ib";
import { regionalCreditsMc2026 } from "@/features/taxes/rules/es/regional-credits/mc";
import { regionalCreditsMd2026 } from "@/features/taxes/rules/es/regional-credits/md";
import { regionalCreditsRi2026 } from "@/features/taxes/rules/es/regional-credits/ri";
import { regionalCreditsVc2026 } from "@/features/taxes/rules/es/regional-credits/vc";
import { regionalCreditsText } from "@/lib/i18n/regional-credits";

const nothing: CreditFacts = { age: null, homeRentMinor: 0, newborns: 0, recentChildren: 0, registeredThisYear: false, netBaseMinor: null, grossBaseMinor: null };
const find = (rule: typeof regionalCreditsCt2026) => (id: string) => {
  const credit = rule.value.credits.find((item) => item.id === id);
  if (!credit) throw new Error(id);
  return credit;
};
const ct = find(regionalCreditsCt2026);
const md = find(regionalCreditsMd2026);
const an = find(regionalCreditsAn2026);
const vc = find(regionalCreditsVc2026);
const ga = find(regionalCreditsGa2026);
const cl = find(regionalCreditsCl2026);
const cm = find(regionalCreditsCm2026);
const mc = find(regionalCreditsMc2026);
const ar = find(regionalCreditsAr2026);
const asturias = find(regionalCreditsAs2026);
const ib = find(regionalCreditsIb2026);
const cn = find(regionalCreditsCn2026);
const cb = find(regionalCreditsCb2026);
const ex = find(regionalCreditsEx2026);
const ri = find(regionalCreditsRi2026);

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
        expect(credit.page).toMatch(/^[a-z0-9_-]+$/);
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
    for (const id of ["es.irpf.regional-credits.an.2026", "es.irpf.regional-credits.ar.2026", "es.irpf.regional-credits.as.2026", "es.irpf.regional-credits.cb.2026", "es.irpf.regional-credits.cl.2026", "es.irpf.regional-credits.cm.2026", "es.irpf.regional-credits.cn.2026", "es.irpf.regional-credits.ct.2026", "es.irpf.regional-credits.ex.2026", "es.irpf.regional-credits.ga.2026", "es.irpf.regional-credits.ib.2026", "es.irpf.regional-credits.mc.2026", "es.irpf.regional-credits.md.2026", "es.irpf.regional-credits.ri.2026", "es.irpf.regional-credits.vc.2026"]) {
      const rule = ruleCatalog().find((item) => item.id === id);
      expect(rule?.topic, id).toBe("income-tax");
      expect(rule?.pendingLegalBasis?.recheckOn, id).toBe("2027-03-31");
    }
  });

  it("lists nothing outside the rule's year or for a community without a list", () => {
    expect(regionalCreditsOn("CT", "2026-12-31")).toBe(regionalCreditsCt2026);
    expect(regionalCreditsOn("CT", "2027-01-01")).toBeNull();
    expect(regionalCreditsOn("CT", "2025-12-31")).toBeNull();
    expect(regionalCreditsOn(null, "2026-12-31")).toBeNull();
    expect(regionalCreditsOn("RI", "2026-12-31")).toBe(regionalCreditsRi2026);
    expect(regionalCreditsOn("RI", "2027-01-01")).toBeNull();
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
    const rich: CreditFacts = { ...nothing, age: 30, homeRentMinor: 1_200_000, newborns: 1, recentChildren: 1, netBaseMinor: 2_000_000, grossBaseMinor: 2_500_000 };
    expect(creditFigure(ct("ct.home-renovation"), rich)).toEqual({ status: "check", upToMinor: 13_560 });
    // A cap tied to the year's tax is said in words: with no tax yet it would read "up to 0 EUR".
    expect(creditFigure(ct("ct.donations-language"), rich)).toEqual({ status: "check", upToMinor: null });
    expect(creditFigure(ct("ct.donations-environment"), rich)).toEqual({ status: "check", upToMinor: null });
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

describe("Comunidad de Madrid, the 2025 manual", () => {
  it("has the twenty-three credits of the official page", () => {
    expect(regionalCreditsMd2026.value.credits).toHaveLength(23);
  });

  it("works out the rent credit: 30 % up to 1,237.20 EUR, under 40, base up to 26,414.22 EUR, rent over 20 % of the base", () => {
    const rent = md("md.rent");
    const young = { ...nothing, age: 39, homeRentMinor: 1_200_000 };
    expect(creditFigure(rent, young)).toEqual({ status: "amount", amountMinor: 123_720 });
    expect(creditFigure(rent, { ...young, homeRentMinor: 300_000 })).toEqual({ status: "amount", amountMinor: 90_000 });
    expect(creditFigure(rent, { ...young, age: 40 })).toEqual({ status: "excluded", reason: "age" });
    expect(creditFigure(rent, { ...young, age: null })).toEqual({ status: "check", upToMinor: 123_720 });
    expect(creditFigure(rent, { ...young, grossBaseMinor: 2_641_422 })).toEqual({ status: "amount", amountMinor: 123_720 });
    expect(creditFigure(rent, { ...young, grossBaseMinor: 2_641_423 })).toEqual({ status: "excluded", reason: "base" });
    // 5,000 EUR of rent on a base of 25,000 EUR is exactly 20 %: not more than 20 %.
    expect(creditFigure(rent, { ...young, homeRentMinor: 500_000, grossBaseMinor: 2_500_000 })).toEqual({ status: "excluded", reason: "rent-share" });
    expect(creditFigure(rent, { ...young, homeRentMinor: 500_001, grossBaseMinor: 2_500_000 })).toEqual({ status: "amount", amountMinor: 123_720 });
  });

  it("shows the birth credit as a ceiling, because two parents filing apart split it", () => {
    const birth = md("md.birth");
    expect(creditFigure(birth, { ...nothing, recentChildren: 2 })).toEqual({ status: "check", upToMinor: 144_340 });
    expect(creditFigure(birth, nothing)).toEqual({ status: "check", upToMinor: 72_170 });
    expect(creditFigure(birth, { ...nothing, recentChildren: 1, grossBaseMinor: 3_093_001 })).toEqual({ status: "excluded", reason: "base" });
  });

  it("gives 1,031 EUR the year of a first registration under 35, and rules it out from 35", () => {
    const credit = md("md.young-self-employment");
    expect(creditFigure(credit, { ...nothing, age: 34, registeredThisYear: true })).toEqual({ status: "amount", amountMinor: 103_100 });
    expect(creditFigure(credit, { ...nothing, age: 34 })).toEqual({ status: "check", upToMinor: 103_100 });
    expect(creditFigure(credit, { ...nothing, age: null, registeredThisYear: true })).toEqual({ status: "check", upToMinor: 103_100 });
    expect(creditFigure(credit, { ...nothing, age: 35, registeredThisYear: true })).toEqual({ status: "excluded", reason: "age" });
  });

  it("leaves the rest to check, with the ceiling the page gives", () => {
    const facts = { ...nothing, age: 45, homeRentMinor: 1_200_000, grossBaseMinor: 2_000_000 };
    expect(creditFigure(md("md.home-help"), facts)).toEqual({ status: "check", upToMinor: 46_395 });
    expect(creditFigure(md("md.education"), facts)).toEqual({ status: "check", upToMinor: 92_790 });
    expect(creditFigure(md("md.mortgage-rate-rise"), facts)).toEqual({ status: "check", upToMinor: 30_000 });
    expect(creditFigure(md("md.mortgage-interest-young"), facts)).toEqual({ status: "excluded", reason: "age" });
    expect(creditFigure(md("md.donations"), facts)).toEqual({ status: "check", upToMinor: null });
    expect(creditFigure(md("md.large-family"), facts)).toEqual({ status: "check", upToMinor: null });
    expect(creditFigure(md("md.foster-elderly"), { ...facts, grossBaseMinor: 2_700_000 })).toEqual({ status: "excluded", reason: "base" });
  });
});

describe("Andalucía, the 2025 manual", () => {
  it("has the seventeen credits of the official page", () => {
    expect(regionalCreditsAn2026.value.credits).toHaveLength(17);
  });

  it("works out the rent credit: 15 % up to 1,200 EUR under 35, base up to 25,000 EUR, other routes left to check", () => {
    const rent = an("an.rent");
    const young = { ...nothing, age: 34, homeRentMinor: 600_000 };
    expect(creditFigure(rent, young)).toEqual({ status: "amount", amountMinor: 90_000 });
    expect(creditFigure(rent, { ...young, homeRentMinor: 1_200_000 })).toEqual({ status: "amount", amountMinor: 120_000 });
    // From 35 the page still opens it to people over 65, victims and people with a disability.
    expect(creditFigure(rent, { ...young, age: 35 })).toEqual({ status: "check", upToMinor: 90_000 });
    expect(creditFigure(rent, { ...young, grossBaseMinor: 2_500_000 })).toEqual({ status: "amount", amountMinor: 90_000 });
    expect(creditFigure(rent, { ...young, grossBaseMinor: 2_500_001 })).toEqual({ status: "excluded", reason: "base" });
  });

  it("applies the two income limits and gives a ceiling to the rest", () => {
    expect(creditFigure(an("an.birth"), { ...nothing, newborns: 1 })).toEqual({ status: "check", upToMinor: 20_000 });
    expect(creditFigure(an("an.large-family"), { ...nothing, grossBaseMinor: 2_600_000 })).toEqual({ status: "excluded", reason: "base" });
    expect(creditFigure(an("an.education"), { ...nothing, grossBaseMinor: 2_600_000 })).toEqual({ status: "check", upToMinor: 15_000 });
    expect(creditFigure(an("an.education"), { ...nothing, grossBaseMinor: 8_000_001 })).toEqual({ status: "excluded", reason: "base" });
    expect(creditFigure(an("an.home-purchase"), nothing)).toEqual({ status: "check", upToMinor: 54_240 });
    expect(creditFigure(an("an.legal-defence"), nothing)).toEqual({ status: "check", upToMinor: 20_000 });
    expect(creditFigure(an("an.sport"), nothing)).toEqual({ status: "check", upToMinor: 10_000 });
  });
});

describe("Comunitat Valenciana, the 2025 manual", () => {
  it("has the thirty-nine credits of the official page", () => {
    expect(regionalCreditsVc2026.value.credits).toHaveLength(39);
  });

  it("works out the rent credit at any age, with the higher rate at 35 or under", () => {
    const rent = vc("vc.rent");
    const paid = { ...nothing, homeRentMinor: 600_000 };
    expect(creditFigure(rent, { ...paid, age: 50 })).toEqual({ status: "amount", amountMinor: 80_000 });
    expect(creditFigure(rent, { ...paid, age: 50, homeRentMinor: 300_000 })).toEqual({ status: "amount", amountMinor: 60_000 });
    expect(creditFigure(rent, { ...paid, age: 35 })).toEqual({ status: "amount", amountMinor: 95_000 });
    expect(creditFigure(rent, { ...paid, age: 35, homeRentMinor: 300_000 })).toEqual({ status: "amount", amountMinor: 75_000 });
    // Without the age NEVIO keeps the general rate: the lower figure, never one the person may not reach.
    expect(creditFigure(rent, paid)).toEqual({ status: "amount", amountMinor: 80_000 });
  });

  it("turns a figure into a ceiling between 27,000 and 30,000 EUR of base, and rules it out above", () => {
    const rent = vc("vc.rent");
    const paid = { ...nothing, age: 50, homeRentMinor: 600_000 };
    expect(creditFigure(rent, { ...paid, grossBaseMinor: 2_700_000 })).toEqual({ status: "amount", amountMinor: 80_000 });
    expect(creditFigure(rent, { ...paid, grossBaseMinor: 2_700_001 })).toEqual({ status: "check", upToMinor: 80_000 });
    expect(creditFigure(rent, { ...paid, grossBaseMinor: 3_000_001 })).toEqual({ status: "excluded", reason: "base" });
    expect(creditFigure(vc("vc.large-family"), { ...nothing, grossBaseMinor: 3_400_000 })).toEqual({ status: "check", upToMinor: 33_000 });
    expect(creditFigure(vc("vc.culture-pass"), { ...nothing, grossBaseMinor: 5_000_000 })).toEqual({ status: "excluded", reason: "base" });
    expect(creditFigure(vc("vc.health"), { ...nothing, grossBaseMinor: 5_900_000 })).toEqual({ status: "check", upToMinor: 40_000 });
  });

  it("rules out the first-home credit past 35 and leaves the gifts in words", () => {
    expect(creditFigure(vc("vc.first-home-young"), { ...nothing, age: 36 })).toEqual({ status: "excluded", reason: "age" });
    expect(creditFigure(vc("vc.donations-language"), nothing)).toEqual({ status: "check", upToMinor: null });
    expect(creditFigure(vc("vc.music"), nothing)).toEqual({ status: "check", upToMinor: 15_000 });
    expect(creditFigure(vc("vc.birth"), { ...nothing, recentChildren: 1 })).toEqual({ status: "check", upToMinor: 60_000 });
  });
});

describe("Galicia, the 2025 manual", () => {
  it("has the twenty-five credits of the official page", () => {
    expect(regionalCreditsGa2026.value.credits).toHaveLength(25);
  });

  it("works out the rent credit: 10 % up to 300 EUR at 35 or under, base up to 22,000 EUR", () => {
    const rent = ga("ga.rent");
    const young = { ...nothing, age: 35, homeRentMinor: 600_000 };
    expect(creditFigure(rent, young)).toEqual({ status: "amount", amountMinor: 30_000 });
    expect(creditFigure(rent, { ...young, homeRentMinor: 200_000 })).toEqual({ status: "amount", amountMinor: 20_000 });
    expect(creditFigure(rent, { ...young, age: 36 })).toEqual({ status: "excluded", reason: "age" });
    expect(creditFigure(rent, { ...young, grossBaseMinor: 2_200_001 })).toEqual({ status: "excluded", reason: "base" });
  });

  it("uses the base less allowances for childcare and leaves aid-based credits without a figure", () => {
    expect(creditFigure(ga("ga.childcare"), { ...nothing, netBaseMinor: 2_200_000 })).toEqual({ status: "check", upToMinor: 40_000 });
    expect(creditFigure(ga("ga.childcare"), { ...nothing, netBaseMinor: 2_200_001 })).toEqual({ status: "excluded", reason: "net-base" });
    expect(creditFigure(ga("ga.birth"), { ...nothing, newborns: 1 })).toEqual({ status: "check", upToMinor: 36_000 });
    expect(creditFigure(ga("ga.wildfire-aid"), nothing)).toEqual({ status: "check", upToMinor: null });
    expect(creditFigure(ga("ga.energy-works"), nothing)).toEqual({ status: "check", upToMinor: 135_000 });
    expect(creditFigure(ga("ga.donations-research"), nothing)).toEqual({ status: "check", upToMinor: null });
  });
});

describe("Castilla y León, the 2025 manual", () => {
  it("has the seventeen credits of the official page", () => {
    expect(regionalCreditsCl2026.value.credits).toHaveLength(17);
  });

  it("works out the rent credit: 20 % up to 459 EUR under 36, base less allowances up to 18,900 EUR", () => {
    const rent = cl("cl.rent");
    const young = { ...nothing, age: 35, homeRentMinor: 600_000 };
    expect(creditFigure(rent, young)).toEqual({ status: "amount", amountMinor: 45_900 });
    expect(creditFigure(rent, { ...young, homeRentMinor: 200_000 })).toEqual({ status: "amount", amountMinor: 40_000 });
    expect(creditFigure(rent, { ...young, age: 36 })).toEqual({ status: "excluded", reason: "age" });
    expect(creditFigure(rent, { ...young, netBaseMinor: 1_890_000 })).toEqual({ status: "amount", amountMinor: 45_900 });
    expect(creditFigure(rent, { ...young, netBaseMinor: 1_890_001 })).toEqual({ status: "excluded", reason: "net-base" });
  });

  it("gives ceilings to the rest", () => {
    expect(creditFigure(cl("cl.birth"), { ...nothing, newborns: 1 })).toEqual({ status: "check", upToMinor: 101_000 });
    expect(creditFigure(cl("cl.new-build-home"), nothing)).toEqual({ status: "check", upToMinor: 67_800 });
    expect(creditFigure(cl("cl.electric-car"), nothing)).toEqual({ status: "check", upToMinor: 400_000 });
    expect(creditFigure(cl("cl.donations-heritage"), nothing)).toEqual({ status: "check", upToMinor: null });
    expect(regionalCreditsText.es.how(cl("cl.new-build-home").amount, (minor) => `${minor / 100} EUR`)).toContain("7,5 %");
  });
});

describe("Castilla-La Mancha, the 2025 manual", () => {
  it("has the twenty-seven credits of the official page", () => {
    expect(regionalCreditsCm2026.value.credits).toHaveLength(27);
  });

  it("works out the rent credit under 36 and is careful with a limit read on a base NEVIO does not hold", () => {
    const rent = cm("cm.rent-young");
    const young = { ...nothing, age: 35, homeRentMinor: 600_000 };
    expect(creditFigure(rent, young)).toEqual({ status: "amount", amountMinor: 50_000 });
    expect(creditFigure(rent, { ...young, homeRentMinor: 200_000 })).toEqual({ status: "amount", amountMinor: 30_000 });
    expect(creditFigure(rent, { ...young, age: 36 })).toEqual({ status: "excluded", reason: "age" });
    // Plain base over 12,500 EUR but base less the whole allowance under it: children could bring it under. To check.
    expect(creditFigure(rent, { ...young, grossBaseMinor: 1_600_000, netBaseMinor: 1_000_000 })).toEqual({ status: "check", upToMinor: 50_000 });
    expect(creditFigure(rent, { ...young, grossBaseMinor: 2_000_000, netBaseMinor: 1_300_000 })).toEqual({ status: "excluded", reason: "net-base" });
    expect(creditFigure(rent, { ...young, grossBaseMinor: 1_200_000, netBaseMinor: 600_000 })).toEqual({ status: "amount", amountMinor: 50_000 });
  });

  it("applies the 27,000 EUR limit and gives ceilings to the rest", () => {
    expect(creditFigure(cm("cm.nursery"), { ...nothing, grossBaseMinor: 2_700_001 })).toEqual({ status: "excluded", reason: "base" });
    expect(creditFigure(cm("cm.nursery"), nothing)).toEqual({ status: "check", upToMinor: 50_000 });
    expect(creditFigure(cm("cm.birth"), { ...nothing, newborns: 1 })).toEqual({ status: "check", upToMinor: 10_000 });
    expect(creditFigure(cm("cm.move"), { ...nothing, grossBaseMinor: 2_294_600 })).toEqual({ status: "excluded", reason: "base" });
    expect(creditFigure(cm("cm.rural-residence"), nothing)).toEqual({ status: "check", upToMinor: null });
    expect(creditFigure(cm("cm.mortgage-interest-young"), { ...nothing, age: 40 })).toEqual({ status: "excluded", reason: "age" });
  });
});

describe("Región de Murcia, the 2025 manual", () => {
  it("has the twenty-eight credits of the official page", () => {
    expect(regionalCreditsMc2026.value.credits).toHaveLength(28);
  });

  it("works out the rent credit at 40 or under and leaves the other routes to check", () => {
    const rent = mc("mc.rent");
    const paid = { ...nothing, homeRentMinor: 600_000 };
    expect(creditFigure(rent, { ...paid, age: 40 })).toEqual({ status: "amount", amountMinor: 30_000 });
    expect(creditFigure(rent, { ...paid, age: 40, homeRentMinor: 200_000 })).toEqual({ status: "amount", amountMinor: 20_000 });
    // Past 40 a large family or a disability still opens it.
    expect(creditFigure(rent, { ...paid, age: 41 })).toEqual({ status: "check", upToMinor: 30_000 });
    expect(creditFigure(rent, { ...paid, age: 40, grossBaseMinor: 4_100_000, netBaseMinor: 3_500_000 })).toEqual({ status: "check", upToMinor: 30_000 });
    expect(creditFigure(rent, { ...paid, age: 40, grossBaseMinor: 5_000_000, netBaseMinor: 4_200_000 })).toEqual({ status: "excluded", reason: "net-base" });
  });

  it("applies each credit's own income limit", () => {
    expect(creditFigure(mc("mc.working-women"), { ...nothing, grossBaseMinor: 2_000_001 })).toEqual({ status: "excluded", reason: "base" });
    expect(creditFigure(mc("mc.home-young"), { ...nothing, age: 40, grossBaseMinor: 4_000_000 })).toEqual({ status: "excluded", reason: "base" });
    expect(creditFigure(mc("mc.home-young"), { ...nothing, age: 41 })).toEqual({ status: "excluded", reason: "age" });
    expect(creditFigure(mc("mc.birth"), { ...nothing, newborns: 1 })).toEqual({ status: "check", upToMinor: 10_000 });
    expect(creditFigure(mc("mc.charging-point"), nothing)).toEqual({ status: "check", upToMinor: 400_000 });
    expect(creditFigure(mc("mc.donations-culture"), nothing)).toEqual({ status: "check", upToMinor: null });
    expect(creditFigure(mc("mc.water-saving"), nothing)).toEqual({ status: "check", upToMinor: 6_000 });
  });
});

describe("Aragón, the 2025 manual", () => {
  it("has the nineteen credits of the official page", () => {
    expect(regionalCreditsAr2026.value.credits).toHaveLength(19);
  });

  it("has no credit NEVIO can work out alone, and applies the limits it can see", () => {
    const facts = { ...nothing, age: 30, homeRentMinor: 900_000, newborns: 1, recentChildren: 1, registeredThisYear: true };
    expect(creditLines(regionalCreditsAr2026.value, facts, "2026-12-10").every((line) => line.figure.status === "check")).toBe(true);
    expect(creditFigure(ar("ar.third-child"), { ...nothing, netBaseMinor: 2_100_001 })).toEqual({ status: "excluded", reason: "net-base" });
    expect(creditFigure(ar("ar.third-child"), { ...nothing, netBaseMinor: 2_100_000 })).toEqual({ status: "check", upToMinor: 50_000 });
    expect(creditFigure(ar("ar.over-70"), { ...nothing, grossBaseMinor: 2_300_001 })).toEqual({ status: "excluded", reason: "base" });
    expect(creditFigure(ar("ar.nursery"), { ...nothing, grossBaseMinor: 3_500_000 })).toEqual({ status: "excluded", reason: "base" });
    expect(creditFigure(ar("ar.rent-after-foreclosure"), nothing)).toEqual({ status: "check", upToMinor: 48_000 });
    expect(creditFigure(ar("ar.donations"), nothing)).toEqual({ status: "check", upToMinor: null });
  });
});

describe("Principado de Asturias, the 2025 manual", () => {
  it("has the twenty-seven credits of the official page", () => {
    expect(regionalCreditsAs2026.value.credits).toHaveLength(27);
  });

  it("works out the rent credit at any age, at 30 % up to 1,500 EUR for 35 or under", () => {
    const rent = asturias("as.rent");
    const paid = { ...nothing, homeRentMinor: 600_000 };
    expect(creditFigure(rent, { ...paid, age: 50 })).toEqual({ status: "amount", amountMinor: 50_000 });
    expect(creditFigure(rent, { ...paid, age: 35 })).toEqual({ status: "amount", amountMinor: 150_000 });
    expect(creditFigure(rent, { ...paid, age: 35, homeRentMinor: 300_000 })).toEqual({ status: "amount", amountMinor: 90_000 });
    expect(creditFigure(rent, paid)).toEqual({ status: "amount", amountMinor: 50_000 });
    expect(creditFigure(rent, { ...paid, age: 35, grossBaseMinor: 3_500_001 })).toEqual({ status: "excluded", reason: "base" });
  });

  it("rules the young people's credits out past 35 and keeps the general amounts elsewhere", () => {
    expect(creditFigure(asturias("as.young-living-costs"), { ...nothing, age: 36 })).toEqual({ status: "excluded", reason: "age" });
    expect(creditFigure(asturias("as.young-living-costs"), { ...nothing, age: 30, grossBaseMinor: 2_800_001 })).toEqual({ status: "excluded", reason: "base" });
    expect(creditFigure(asturias("as.leaving-home"), { ...nothing, age: 30 })).toEqual({ status: "check", upToMinor: 100_000 });
    // Registering as self-employed counts only in a municipality at risk of depopulation, which NEVIO does not know.
    expect(creditFigure(asturias("as.self-employed-depopulated"), { ...nothing, age: 30, registeredThisYear: true })).toEqual({ status: "check", upToMinor: 100_000 });
    expect(creditFigure(asturias("as.electric-vehicle"), nothing)).toEqual({ status: "check", upToMinor: 750_000 });
    expect(creditFigure(asturias("as.nursery"), { ...nothing, grossBaseMinor: 3_000_000 })).toEqual({ status: "check", upToMinor: 50_000 });
  });
});

describe("Illes Balears, the 2025 manual", () => {
  it("has the twenty-four credits of the official page", () => {
    expect(regionalCreditsIb2026.value.credits).toHaveLength(24);
  });

  it("works out the rent credit under 36 and the credit for a first registration", () => {
    const rent = ib("ib.rent");
    const paid = { ...nothing, homeRentMinor: 600_000 };
    expect(creditFigure(rent, { ...paid, age: 35 })).toEqual({ status: "amount", amountMinor: 53_000 });
    expect(creditFigure(rent, { ...paid, age: 35, homeRentMinor: 200_000 })).toEqual({ status: "amount", amountMinor: 30_000 });
    // Past 35 the self-employed with 183 days registered, among others, still have it at a higher rate.
    expect(creditFigure(rent, { ...paid, age: 40 })).toEqual({ status: "check", upToMinor: 53_000 });
    expect(creditFigure(rent, { ...paid, age: 35, grossBaseMinor: 4_290_001 })).toEqual({ status: "excluded", reason: "base" });
    // Between the usual limit and that of large families, only a family has it.
    expect(creditFigure(rent, { ...paid, age: 35, grossBaseMinor: 3_500_000 })).toEqual({ status: "check", upToMinor: 53_000 });
    const start = ib("ib.self-employment");
    expect(creditFigure(start, { ...nothing, registeredThisYear: true })).toEqual({ status: "amount", amountMinor: 100_000 });
    expect(creditFigure(start, nothing)).toEqual({ status: "check", upToMinor: 100_000 });
    expect(creditFigure(start, { ...nothing, registeredThisYear: true, grossBaseMinor: 3_300_001 })).toEqual({ status: "excluded", reason: "base" });
  });

  it("gives ceilings to the rest", () => {
    expect(creditFigure(ib("ib.birth"), { ...nothing, newborns: 1 })).toEqual({ status: "check", upToMinor: 80_000 });
    expect(creditFigure(ib("ib.home-sustainability"), nothing)).toEqual({ status: "check", upToMinor: 500_000 });
    expect(creditFigure(ib("ib.donations-research"), nothing)).toEqual({ status: "check", upToMinor: null });
    expect(creditFigure(ib("ib.languages"), { ...nothing, grossBaseMinor: 3_300_001 })).toEqual({ status: "excluded", reason: "base" });
  });
});

describe("Canarias, the 2025 manual", () => {
  it("has the twenty-seven credits of the official chapter", () => {
    expect(regionalCreditsCn2026.value.credits).toHaveLength(27);
  });

  it("works out the rent credit at any age, with a higher ceiling under 40", () => {
    const rent = cn("cn.rent");
    const paid = { ...nothing, homeRentMinor: 600_000, grossBaseMinor: 2_000_000 };
    expect(creditFigure(rent, { ...paid, age: 45 })).toEqual({ status: "amount", amountMinor: 74_000 });
    expect(creditFigure(rent, { ...paid, age: 39 })).toEqual({ status: "amount", amountMinor: 76_000 });
    expect(creditFigure(rent, { ...paid, age: 45, homeRentMinor: 250_000 })).toEqual({ status: "amount", amountMinor: 60_000 });
    // The rent has to be above 10% of the base.
    expect(creditFigure(rent, { ...paid, age: 45, homeRentMinor: 200_000 })).toEqual({ status: "excluded", reason: "rent-share" });
    expect(creditFigure(rent, { ...paid, age: 45, grossBaseMinor: 4_645_501 })).toEqual({ status: "excluded", reason: "base" });
  });

  it("gives ceilings to the rest", () => {
    expect(creditFigure(cn("cn.birth"), { ...nothing, newborns: 1 })).toEqual({ status: "check", upToMinor: 26_500 });
    expect(creditFigure(cn("cn.nursery"), nothing)).toEqual({ status: "check", upToMinor: 53_000 });
    expect(creditFigure(cn("cn.donations-nonprofits"), nothing)).toEqual({ status: "check", upToMinor: null });
    expect(creditFigure(cn("cn.single-parent"), { ...nothing, grossBaseMinor: 4_645_501 })).toEqual({ status: "excluded", reason: "base" });
  });
});

describe("Cantabria, the 2025 manual", () => {
  it("has the twenty-one credits of the official page", () => {
    expect(regionalCreditsCb2026.value.credits).toHaveLength(21);
  });

  it("works out the rent credit under 36, with no income limit", () => {
    const rent = cb("cb.rent");
    const paid = { ...nothing, homeRentMinor: 600_000, grossBaseMinor: 2_000_000 };
    expect(creditFigure(rent, { ...paid, age: 35 })).toEqual({ status: "amount", amountMinor: 30_000 });
    expect(creditFigure(rent, { ...paid, age: 35, homeRentMinor: 250_000 })).toEqual({ status: "amount", amountMinor: 25_000 });
    // From 36 on, those of 65 or over and people with a disability still have it.
    expect(creditFigure(rent, { ...paid, age: 36 })).toEqual({ status: "check", upToMinor: 30_000 });
    expect(creditFigure(rent, { ...paid, age: 35, homeRentMinor: 200_000 })).toEqual({ status: "excluded", reason: "rent-share" });
    expect(creditFigure(rent, { ...paid, age: 35, grossBaseMinor: 5_000_000 })).toEqual({ status: "amount", amountMinor: 30_000 });
  });

  it("gives ceilings to the rest and rules out by age and by net base", () => {
    expect(creditFigure(cb("cb.birth"), { ...nothing, recentChildren: 1 })).toEqual({ status: "check", upToMinor: 140_000 });
    expect(creditFigure(cb("cb.residence-depopulation"), { ...nothing, age: 40 })).toEqual({ status: "excluded", reason: "age" });
    expect(creditFigure(cb("cb.residence-depopulation"), { ...nothing, age: 39 })).toEqual({ status: "check", upToMinor: null });
    expect(creditFigure(cb("cb.health-costs"), { ...nothing, netBaseMinor: 2_294_601 })).toEqual({ status: "excluded", reason: "net-base" });
    expect(creditFigure(cb("cb.health-costs"), nothing)).toEqual({ status: "check", upToMinor: 50_000 });
  });
});

describe("Extremadura, the 2025 manual", () => {
  it("has the nineteen credits of the official page", () => {
    expect(regionalCreditsEx2026.value.credits).toHaveLength(19);
  });

  it("works out the rent credit under 36 up to a base of 28,000 EUR", () => {
    const rent = ex("ex.rent");
    const paid = { ...nothing, homeRentMinor: 600_000, grossBaseMinor: 2_000_000 };
    expect(creditFigure(rent, { ...paid, age: 35 })).toEqual({ status: "amount", amountMinor: 100_000 });
    expect(creditFigure(rent, { ...paid, age: 35, homeRentMinor: 200_000 })).toEqual({ status: "amount", amountMinor: 60_000 });
    // From 36 on, large families and people with a disability, among others, still have it.
    expect(creditFigure(rent, { ...paid, age: 36 })).toEqual({ status: "check", upToMinor: 100_000 });
    // Above the limit only a large family in a small municipality keeps it.
    expect(creditFigure(rent, { ...paid, age: 35, grossBaseMinor: 2_800_001 })).toEqual({ status: "check", upToMinor: 100_000 });
  });

  it("gives ceilings to the rest and rules out by age and by base", () => {
    expect(creditFigure(ex("ex.mortgage-interest-young"), { ...nothing, age: 36 })).toEqual({ status: "excluded", reason: "age" });
    expect(creditFigure(ex("ex.mortgage-interest-young"), { ...nothing, age: 35 })).toEqual({ status: "check", upToMinor: 25_000 });
    expect(creditFigure(ex("ex.widowed"), { ...nothing, grossBaseMinor: 2_800_001 })).toEqual({ status: "excluded", reason: "base" });
    expect(creditFigure(ex("ex.newcomers"), nothing)).toEqual({ status: "check", upToMinor: null });
    expect(creditFigure(ex("ex.empty-homes"), nothing)).toEqual({ status: "check", upToMinor: 120_000 });
  });
});

describe("La Rioja, the 2025 manual", () => {
  it("has the twenty-four credits of the official page", () => {
    expect(regionalCreditsRi2026.value.credits).toHaveLength(24);
  });

  it("works out the rent credit under 36 up to a base of 18,030 EUR", () => {
    const rent = ri("ri.rent");
    const paid = { ...nothing, homeRentMinor: 600_000, grossBaseMinor: 1_500_000 };
    expect(creditFigure(rent, { ...paid, age: 35 })).toEqual({ status: "amount", amountMinor: 30_000 });
    expect(creditFigure(rent, { ...paid, age: 35, homeRentMinor: 200_000 })).toEqual({ status: "amount", amountMinor: 20_000 });
    expect(creditFigure(rent, { ...paid, age: 36 })).toEqual({ status: "excluded", reason: "age" });
    // The limit is on the taxable base, which NEVIO does not hold: above it the credit is to be checked.
    expect(creditFigure(rent, { ...paid, age: 35, grossBaseMinor: 1_803_001 })).toEqual({ status: "check", upToMinor: 30_000 });
  });

  it("gives ceilings to the rest and rules out by age", () => {
    expect(creditFigure(ri("ri.birth"), { ...nothing, newborns: 1 })).toEqual({ status: "check", upToMinor: 60_000 });
    expect(creditFigure(ri("ri.internet-young"), { ...nothing, age: 36 })).toEqual({ status: "excluded", reason: "age" });
    expect(creditFigure(ri("ri.internet-young"), { ...nothing, age: 35 })).toEqual({ status: "check", upToMinor: null });
    expect(creditFigure(ri("ri.mortgage-interest"), nothing)).toEqual({ status: "check", upToMinor: 75_000 });
    expect(creditFigure(ri("ri.patronage"), nothing)).toEqual({ status: "check", upToMinor: null });
  });

  it("covers the fifteen communities", () => {
    expect(Object.keys(regionalCredits2026)).toHaveLength(15);
  });
});
