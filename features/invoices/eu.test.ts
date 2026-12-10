import { describe, expect, it } from "vitest";
import { checkVies, isIntraEuReverseCharge, viesNumber, withReverseChargeMention } from "@/features/invoices/eu";

const answer = (body: unknown, ok = true) => (async () => ({ ok, json: async () => body })) as unknown as typeof fetch;

describe("invoices to EU business clients", () => {
  it("writes VAT numbers the VIES way", () => {
    expect(viesNumber("ES", "12345678Z")).toBe("ES12345678Z");
    expect(viesNumber("FR", "FR 12 345 678 901")).toBe("FR12345678901");
    expect(viesNumber("GR", "123456789")).toBe("EL123456789");
  });

  it("applies only to another EU country with a line without VAT", () => {
    expect(isIntraEuReverseCharge("FR", ["no_vat"])).toBe(true);
    expect(isIntraEuReverseCharge("ES", ["no_vat"])).toBe(false);
    expect(isIntraEuReverseCharge("US", ["no_vat"])).toBe(false);
    expect(isIntraEuReverseCharge("DE", ["rate_21"])).toBe(false);
  });

  it("adds the reverse charge mention once", () => {
    expect(withReverseChargeMention("")).toBe("Inversión del sujeto pasivo.");
    expect(withReverseChargeMention("Art. 69 LIVA")).toBe("Inversión del sujeto pasivo. Art. 69 LIVA");
    expect(withReverseChargeMention("Operación con inversion del sujeto pasivo")).toBe("Operación con inversion del sujeto pasivo");
  });

  it("reads the VIES answer and never throws", async () => {
    expect(await checkVies("FR", "12345678901", answer({ isValid: true }))).toBe("valid");
    expect(await checkVies("FR", "12345678901", answer({ isValid: false, userError: "INVALID" }))).toBe("invalid");
    expect(await checkVies("FR", "12345678901", answer({ isValid: false, userError: "MS_UNAVAILABLE" }))).toBe("unavailable");
    expect(await checkVies("FR", "12345678901", answer({}, false))).toBe("unavailable");
    const failing = (async () => {
      throw new Error("network");
    }) as unknown as typeof fetch;
    expect(await checkVies("FR", "12345678901", failing)).toBe("unavailable");
  });
});
