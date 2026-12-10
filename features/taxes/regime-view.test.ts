import { describe, expect, it } from "vitest";
import { onboardingText } from "@/lib/i18n/onboarding";
import { estimateSetAside } from "@/features/taxes/set-aside";
import { shownReserve, taxesScreen } from "@/features/taxes/regime-view";

const eur = "EUR";
const client = { amountMinor: 106_000, currency: eur, vatTreatment: "rate_21" as const, withholdingPercent: 15, category: "client_receipt" };
const software = { amountMinor: -12_100, currency: eur, vatTreatment: "rate_21" as const, withholdingPercent: null, category: "telecom_software" };

describe("what a módulos activity is shown", () => {
  it("drops the Modelo 130 and the Renta from the taxes screen", () => {
    expect(taxesScreen("modules")).toEqual({ modelo130: false, renta: false, vatOnly: true });
    for (const regime of ["direct", "unknown", null] as const) {
      expect(taxesScreen(regime)).toEqual({ modelo130: true, renta: true, vatOnly: false });
    }
  });

  it("sets the overview reserve to the quarter's VAT", () => {
    const estimate = estimateSetAside({ today: "2026-12-02", quarterRows: [client, software], yearRows: [client, client, software] });
    expect(estimate).not.toBeNull();
    if (!estimate) {
      return;
    }
    expect(estimate.incomeTaxMinor).toBeGreaterThan(0);
    expect(shownReserve(estimate, "modules")).toBe(estimate.vatMinor);
    expect(shownReserve(estimate, "direct")).toBe(estimate.totalMinor);
    expect(shownReserve(estimate, null)).toBe(estimate.totalMinor);
  });

  it("says the VAT figure assumes the general regime", () => {
    expect(onboardingText.en.business.taxRegimeModulesNote).toContain(
      "The VAT below is only right if you are in the general VAT regime.",
    );
    expect(onboardingText.es.business.taxRegimeModulesNote).toContain(
      "El IVA de abajo solo es correcto si estás en régimen general de IVA.",
    );
  });
});
