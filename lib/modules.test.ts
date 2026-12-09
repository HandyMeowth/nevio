import { describe, expect, it } from "vitest";
import { productModules, type ProductModule } from "@/lib/modules";

describe("productModules", () => {
  it("keeps unimplemented domains from looking live", () => {
    const planned = (productModules as readonly ProductModule[]).filter((item) => item.status === "planned");
    expect(planned.map((item) => item.id)).toEqual([]);
    const calendar = productModules.find((item) => item.id === "calendar");
    expect(calendar?.status).toBe("shell");
    expect(calendar?.href).toBe("/calendar");
    expect(calendar?.description.toLowerCase()).toContain("no tax amount");
    for (const item of planned) {
      expect(item).not.toHaveProperty("href");
    }
  });

  it("does not claim a tax or banking capability", () => {
    const taxes = productModules.find((item) => item.id === "taxes");
    const transactions = productModules.find((item) => item.id === "transactions");
    expect(taxes?.status).toBe("shell");
    expect(taxes?.href).toBe("/taxes");
    expect(taxes?.description.toLowerCase()).toContain("estimate");
    expect(taxes?.description.toLowerCase()).toContain("nothing is filed");
    expect(taxes?.description.toLowerCase()).not.toContain("official");
    const socialSecurity = productModules.find((item) => item.id === "social-security");
    expect(socialSecurity?.status).toBe("shell");
    expect(socialSecurity?.href).toBe("/social-security");
    expect(socialSecurity?.description.toLowerCase()).toContain("estimate");
    expect(socialSecurity?.description.toLowerCase()).toContain("nothing is filed");
    expect(socialSecurity?.description.toLowerCase()).not.toContain("official");
    const documents = productModules.find((item) => item.id === "documents");
    expect(documents?.href).toBe("/documents");
    expect(documents?.description.toLowerCase()).toContain("only when you ask");
    const copilot = productModules.find((item) => item.id === "copilot");
    expect(copilot?.href).toBe("/copilot");
    expect(copilot?.description.toLowerCase()).toContain("calculates no tax amount");
    expect(transactions?.description.toLowerCase()).not.toContain("tax");
    expect(transactions?.href).toBe("/transactions");
  });
});
