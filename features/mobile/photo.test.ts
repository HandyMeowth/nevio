import { describe, expect, it } from "vitest";
import { fitWithin, isShareError, photoFileName } from "@/features/mobile/photo";

describe("fitWithin", () => {
  it("shrinks a phone photo to 2000 px on its longest side", () => {
    expect(fitWithin(4032, 3024)).toEqual({ width: 2000, height: 1500 });
    expect(fitWithin(3024, 4032)).toEqual({ width: 1500, height: 2000 });
  });
  it("never enlarges a small photo", () => {
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
  });
  it("returns nothing for an empty image", () => {
    expect(fitWithin(0, 600)).toEqual({ width: 0, height: 0 });
  });
});

describe("names and errors", () => {
  it("names the photo after the day", () => {
    expect(photoFileName("2026-12-08")).toBe("ticket-2026-12-08.jpg");
  });
  it("accepts only known share errors", () => {
    expect(isShareError("too-large")).toBe(true);
    expect(isShareError("<script>")).toBe(false);
  });
});
