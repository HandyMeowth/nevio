import { describe, expect, it, vi } from "vitest";

const cookieStore = new Map<string, string>();
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "accept-language": "es-ES,es;q=0.9" }),
  cookies: async () => ({ get: (name: string) => (cookieStore.has(name) ? { name, value: cookieStore.get(name) } : undefined) }),
}));

describe("localeFromAcceptLanguage", () => {
  it("uses Spanish unless English is the first language asked for", async () => {
    const { localeFromAcceptLanguage } = await import("@/lib/i18n/request");
    expect(localeFromAcceptLanguage("es-ES,es;q=0.9,en;q=0.8")).toBe("es");
    expect(localeFromAcceptLanguage("ES-mx")).toBe("es");
    expect(localeFromAcceptLanguage("en-GB,es;q=0.9")).toBe("en");
    expect(localeFromAcceptLanguage("EN")).toBe("en");
    expect(localeFromAcceptLanguage("fr-FR,fr;q=0.9,en;q=0.8")).toBe("es");
    expect(localeFromAcceptLanguage("ca-ES")).toBe("es");
    expect(localeFromAcceptLanguage("eng")).toBe("es");
    // A search engine or a tool that states no language reads the Spanish page.
    expect(localeFromAcceptLanguage("")).toBe("es");
    expect(localeFromAcceptLanguage(null)).toBe("es");
  });
});

describe("requestLocale", () => {
  it("prefers the language chosen on the site, and ignores anything else", async () => {
    const { requestLocale, localeCookie } = await import("@/lib/i18n/request");
    cookieStore.clear();
    expect(await requestLocale()).toBe("es");
    cookieStore.set(localeCookie, "en");
    expect(await requestLocale()).toBe("en");
    cookieStore.set(localeCookie, "fr");
    expect(await requestLocale()).toBe("es");
  });
});
