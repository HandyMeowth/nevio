import { afterEach, describe, expect, it, vi } from "vitest";
import { addNewsletterContact } from "@/lib/email/newsletter";

const address = "ada.lovelace@example.com";
const segmentEs = "seg_newsletter_es";
const segmentEn = "seg_newsletter_en";

function response(status: number): Response {
  return new Response("{}", { status, headers: { "Content-Type": "application/json" } });
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function callsOf(fetchMock: ReturnType<typeof vi.fn>): { method: string; url: string }[] {
  return fetchMock.mock.calls.map((call) => {
    const [url, init] = call as [string, RequestInit | undefined];
    return { method: init?.method ?? "GET", url };
  });
}

describe("newsletter confirmation", () => {
  it("creates a new contact and adds it to the language segment", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("RESEND_NEWSLETTER_SEGMENT_ES", segmentEs);
    const fetchMock = vi.fn(async (url: string, _init?: RequestInit) => response(String(url).endsWith("/contacts") ? 201 : 201));
    vi.stubGlobal("fetch", fetchMock);
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(await addNewsletterContact(address, "es")).toBe(true);

    const calls = callsOf(fetchMock);
    expect(calls.map((call) => `${call.method} ${call.url.replaceAll(encodeURIComponent(address), "{email}")}`)).toEqual([
      "POST https://api.resend.com/contacts",
      `POST https://api.resend.com/contacts/{email}/segments/${segmentEs}`,
    ]);
    const body = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
    expect(body).toEqual({ email: address, unsubscribed: false });
    expect(error).not.toHaveBeenCalled();
  });

  it("adds an existing contact, and a 409 on the language segment counts as success", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("RESEND_NEWSLETTER_SEGMENT_EN", segmentEn);
    vi.stubEnv("RESEND_NEWSLETTER_SEGMENT_ES", segmentEs);
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      const method = init?.method ?? "GET";
      if (method === "POST" && String(url).endsWith("/contacts")) {
        return response(409);
      }
      if (method === "GET") {
        return response(200);
      }
      return response(409);
    });
    vi.stubGlobal("fetch", fetchMock);
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(await addNewsletterContact(address, "en")).toBe(true);

    const calls = callsOf(fetchMock);
    expect(calls.map((call) => call.method)).toEqual(["POST", "GET", "POST"]);
    expect(calls[2]?.url).toBe(`https://api.resend.com/contacts/${encodeURIComponent(address)}/segments/${segmentEn}`);
    const logged = error.mock.calls.map((call) => call.map(String).join(" ")).join("\n");
    expect(logged).toContain("POST /contacts");
    expect(logged).toContain("409");
    expect(logged).not.toContain("segments");
    expect(logged).not.toContain(address);
    expect(logged).not.toContain(encodeURIComponent(address));
  });

  it("logs the endpoint and the HTTP status when Resend refuses the contact, never the address", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("RESEND_NEWSLETTER_SEGMENT_ES", segmentEs);
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      const method = init?.method ?? "GET";
      if (method === "POST" && String(url).endsWith("/contacts")) {
        return response(500);
      }
      return response(404);
    });
    vi.stubGlobal("fetch", fetchMock);
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(await addNewsletterContact(address, "es")).toBe(false);

    expect(callsOf(fetchMock)).toHaveLength(2);
    const logged = error.mock.calls.map((call) => call.map(String).join(" ")).join("\n");
    expect(logged).toContain("POST /contacts");
    expect(logged).toContain("500");
    expect(logged).toContain("GET /contacts/{email}");
    expect(logged).toContain("404");
    expect(logged).not.toContain(address);
    expect(logged).not.toContain(encodeURIComponent(address));
  });
});
