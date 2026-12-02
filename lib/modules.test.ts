import { describe, expect, it } from "vitest";
import { productModules } from "@/lib/modules";

describe("productModules", () => {
  it("keeps unimplemented domains from looking live", () => {
    const planned = productModules.filter((item) => item.status === "planned");
    expect(planned.map((item) => item.id)).toEqual([
      "activity",
      "documents",
      "taxes",
      "social-security",
      "calendar",
      "copilot",
    ]);
    for (const item of planned) {
      expect(item).not.toHaveProperty("href");
    }
  });

  it("does not claim a tax or banking capability", () => {
    const taxes = productModules.find((item) => item.id === "taxes");
    const transactions = productModules.find((item) => item.id === "transactions");
    expect(taxes?.description.toLowerCase()).toContain("no spain tax rule");
    expect(transactions?.description.toLowerCase()).toContain("not available");
    expect(transactions?.href).toBe("/transactions");
  });
});
