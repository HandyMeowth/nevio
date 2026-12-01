import { describe, expect, it } from "vitest";
import { effectiveLocale } from "@/lib/locale";

describe("effectiveLocale", () => {
  it("keeps the landing page in English", () => {
    expect(effectiveLocale("/", "es")).toBe("en");
    expect(effectiveLocale("/", "fr")).toBe("en");
  });

  it("uses the saved locale on inner routes", () => {
    expect(effectiveLocale("/overview", "es")).toBe("es");
    expect(effectiveLocale("/settings", "fr")).toBe("fr");
  });
});
