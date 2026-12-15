import { describe, expect, it } from "vitest";
import { readerOffer, readerOfferFor } from "@/features/billing/reader-offer";

const during = new Date("2026-12-15T12:00:00.000Z");
const lastDay = new Date("2027-02-28T12:00:00.000Z");
const expired = new Date("2027-03-01T00:00:00.000Z");

describe("readerOfferFor", () => {
  it("returns the offer for a valid code, including on the last day", () => {
    expect(readerOfferFor("EXPATDAILY", during)).toEqual(readerOffer);
    expect(readerOfferFor("EXPATDAILY", lastDay)).toEqual({ code: "EXPATDAILY", trialDays: 60, validTo: "2027-02-28" });
  });

  it("ignores case and spaces", () => {
    expect(readerOfferFor(" expatdaily ", during)).toEqual(readerOffer);
    expect(readerOfferFor("Expat Daily", during)?.code).toBe("EXPATDAILY");
  });

  it("returns null after the last day", () => {
    expect(readerOfferFor("EXPATDAILY", expired)).toBeNull();
    expect(readerOfferFor("expat daily", expired)).toBeNull();
  });

  it("returns null for an unknown code", () => {
    expect(readerOfferFor("FUNDADOR", during)).toBeNull();
    expect(readerOfferFor("", during)).toBeNull();
    expect(readerOfferFor("   ", during)).toBeNull();
  });
});
