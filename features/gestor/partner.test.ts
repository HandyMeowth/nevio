import { describe, expect, it } from "vitest";
import { partnerLink, partnerMode, partnerRequest } from "@/features/gestor/partner";

describe("partnerLink", () => {
  it("tags the landing page for the partner's CRM", () => {
    expect(partnerLink("https://example.com/nevio?x=1", "renta")).toBe("https://example.com/nevio?x=1&utm_source=nevio&utm_medium=referral&utm_campaign=renta");
  });
});

describe("partnerMode", () => {
  it("prefers the landing page, then the partner's address, then keeps the request", () => {
    expect(partnerMode({ landingUrl: "https://example.com", requestEmail: "a@b.es" })).toBe("landing");
    expect(partnerMode({ landingUrl: null, requestEmail: "a@b.es" })).toBe("email");
    expect(partnerMode({ landingUrl: null, requestEmail: null })).toBe("collect");
    expect(partnerMode({ landingUrl: null, requestEmail: "not-an-email" })).toBe("collect");
  });
});

describe("partnerRequest", () => {
  it("sends only the email, the need and the language, with the agreed discount", () => {
    const request = partnerRequest({ email: "ana@example.com", need: "renta", locale: "en", discountPercent: 20, months: 12 });
    expect(request.subject).toContain("Renta");
    expect(request.text).toContain("ana@example.com");
    expect(request.text).toContain("inglés (asesoramiento por escrito)");
    expect(request.text).toContain("20 % de descuento");
    expect(request.text).not.toMatch(/[–—]/);
  });
});
