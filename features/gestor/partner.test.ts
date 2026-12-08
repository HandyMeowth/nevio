import { describe, expect, it } from "vitest";
import { partnerLink } from "@/features/gestor/partner";

describe("partnerLink", () => {
  it("tags the landing page for the partner's CRM", () => {
    expect(partnerLink("https://example.com/nevio?x=1", "renta")).toBe("https://example.com/nevio?x=1&utm_source=nevio&utm_medium=referral&utm_campaign=renta");
  });
});
