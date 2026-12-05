import { describe, expect, it } from "vitest";
import { scaleIsConsistent, scaleQuotaMinor } from "@/features/taxes/progressive-scale";
import { irpfStateScale2026 } from "@/features/taxes/rules/es/irpf-scales";

const scale = irpfStateScale2026.value;

describe("the state scale of the IRPF", () => {
  it("matches the quota the AEAT prints at the start of every band", () => {
    // Each figure below is the "cuota íntegra" column of the manual, so the engine is checked
    // against the published table rather than against itself.
    expect(scaleQuotaMinor(scale, 0)).toBe(0);
    expect(scaleQuotaMinor(scale, 1_245_000)).toBe(118_275);
    expect(scaleQuotaMinor(scale, 2_020_000)).toBe(211_275);
    expect(scaleQuotaMinor(scale, 3_520_000)).toBe(436_275);
    expect(scaleQuotaMinor(scale, 6_000_000)).toBe(895_075);
    expect(scaleQuotaMinor(scale, 30_000_000)).toBe(6_295_075);
  });

  it("charges only the part of the income that falls inside a band", () => {
    // 20.000 €: 12.450 at 9,5 % plus 7.550 at 12 %.
    expect(scaleQuotaMinor(scale, 2_000_000)).toBe(118_275 + 90_600);
    // 40.000 €: the quota at 35.200 plus 4.800 at 18,5 %.
    expect(scaleQuotaMinor(scale, 4_000_000)).toBe(436_275 + 88_800);
  });

  it("owes nothing on a base of zero or less", () => {
    expect(scaleQuotaMinor(scale, 0)).toBe(0);
    expect(scaleQuotaMinor(scale, -100_000)).toBe(0);
  });

  it("rounds to the cent half up", () => {
    // 12.450,01 €: one cent at 12 % is 0,0012, which rounds to zero.
    expect(scaleQuotaMinor(scale, 1_245_001)).toBe(118_275);
    // 12.500 €: 50 € at 12 % is 6 €.
    expect(scaleQuotaMinor(scale, 1_250_000)).toBe(118_275 + 600);
  });

  it("is internally consistent: every printed quota follows from the bands below it", () => {
    expect(scaleIsConsistent(scale)).toBe(true);
  });

  it("refuses a scale whose printed quota does not follow its rates", () => {
    expect(scaleIsConsistent([
      { fromMinor: 0, quotaAtStartMinor: 0, percentHundredths: 1_000 },
      { fromMinor: 100_000, quotaAtStartMinor: 9_999, percentHundredths: 2_000 },
    ])).toBe(false);
  });
});
