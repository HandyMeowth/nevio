import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    data.set(key, value);
  }
  return data;
}

const valid = {
  city: "barcelona",
  eventName: "Language exchange",
  eventDay: "2027-01-09",
  place: "Gracia",
  url: "https://example.com/event",
  email: "ana@example.com",
  note: "",
};

describe("city event submission", () => {
  it("answers a filled honeypot as if it worked", async () => {
    const { submitCityEventAction } = await import("@/features/city/submit");
    const result = await submitCityEventAction({ status: "idle" }, form({ ...valid, website: "https://spam.example" }));
    expect(result).toEqual({ status: "sent" });
  });

  it("refuses a link that is not https", async () => {
    const { submitCityEventAction } = await import("@/features/city/submit");
    const result = await submitCityEventAction({ status: "idle" }, form({ ...valid, url: "http://example.com/event" }));
    expect(result).toEqual({ status: "invalid" });
  });

  it("refuses an unknown city", async () => {
    const { submitCityEventAction } = await import("@/features/city/submit");
    const result = await submitCityEventAction({ status: "idle" }, form({ ...valid, city: "valencia" }));
    expect(result).toEqual({ status: "invalid" });
  });

  it("refuses a note longer than 300 characters", async () => {
    const { submitCityEventAction } = await import("@/features/city/submit");
    const result = await submitCityEventAction({ status: "idle" }, form({ ...valid, note: "a".repeat(301) }));
    expect(result).toEqual({ status: "invalid" });
  });
});
