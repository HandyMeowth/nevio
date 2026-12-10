import { describe, expect, it } from "vitest";
import { onboardingText } from "@/lib/i18n/onboarding";
import { estimateSetAside } from "@/features/taxes/set-aside";
import { modulesNoteOnTaxes, shownReserve, taxesScreen } from "@/features/taxes/regime-view";

const eur = "EUR";
const client = { amountMinor: 106_000, currency: eur, vatTreatment: "rate_21" as const, withholdingPercent: 15, category: "client_receipt" };
const software = { amountMinor: -12_100, currency: eur, vatTreatment: "rate_21" as const, withholdingPercent: null, category: "telecom_software" };

describe("what a módulos activity is shown", () => {
  it("drops the Modelo 130 and the Renta from the taxes screen", () => {
    expect(taxesScreen("modules")).toMatchObject({ modelo130: false, renta: false, vatOnly: true, modelo303: true });
    for (const regime of ["direct", "unknown", null] as const) {
      expect(taxesScreen(regime)).toMatchObject({ modelo130: true, renta: true, vatOnly: false, modelo303: true });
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

  it("hides the Modelo 303 and the VAT reserve outside the general regime", () => {
    const estimate = estimateSetAside({ today: "2026-12-02", quarterRows: [client, software], yearRows: [client, client, software] });
    expect(estimate).not.toBeNull();
    if (!estimate) {
      return;
    }
    for (const vat of ["recargo_equivalencia", "simplificado", "agricultura", "other"] as const) {
      expect(taxesScreen("direct", vat)).toMatchObject({ modelo303: false, vatChecks: false, modelo390: false, modelo130: true, renta: true });
      expect(shownReserve(estimate, "direct", vat)).toBe(estimate.incomeTaxMinor);
      expect(shownReserve(estimate, "modules", vat)).toBeNull();
      expect(taxesScreen("modules", vat).nothingQuarterly).toBe(true);
    }
    for (const vat of ["general", null] as const) {
      expect(taxesScreen("direct", vat)).toMatchObject({ modelo303: true, modelo130: true, vatOnly: false });
      expect(shownReserve(estimate, "direct", vat)).toBe(estimate.totalMinor);
      expect(shownReserve(estimate, "modules", vat)).toBe(estimate.vatMinor);
    }
    expect(taxesScreen("direct", "general").vatCaution).toBe(false);
    expect(taxesScreen("direct", null).vatCaution).toBe(true);
    expect(taxesScreen("direct", "unknown").vatCaution).toBe(true);
    expect(modulesNoteOnTaxes(onboardingText.en.business.taxRegimeModulesNote, false)).not.toContain("The VAT below");
    expect(modulesNoteOnTaxes(onboardingText.es.business.taxRegimeModulesNote, false)).not.toContain("El IVA de abajo");
  });

  it("keeps the VAT caveat of the módulos note only while the VAT regime is unconfirmed", () => {
    const note = onboardingText.es.business.taxRegimeModulesNote;
    expect(modulesNoteOnTaxes(note, taxesScreen("modules", "general").vatCaution)).not.toContain("El IVA de abajo");
    expect(modulesNoteOnTaxes(note, taxesScreen("modules", "unknown").vatCaution)).toContain("El IVA de abajo");
    expect(modulesNoteOnTaxes(note, taxesScreen("modules", null).vatCaution)).toContain("El IVA de abajo");
    expect(modulesNoteOnTaxes(note, taxesScreen("modules", "recargo_equivalencia").vatCaution)).not.toContain("El IVA de abajo");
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
