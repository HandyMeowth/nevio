import { describe, expect, it } from "vitest";
import { subscribeNewsletterAction } from "@/features/news/actions";

const idle = { status: "idle" } as const;

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    data.set(key, value);
  }
  return data;
}

describe("newsletter sign-up", () => {
  it("refuses an address that is not an email", async () => {
    const result = await subscribeNewsletterAction(idle, form({ email: "ana", consent: "yes", locale: "es" }));
    expect(result).toEqual({ status: "invalid" });
  });

  it("refuses a community and a registration year that are not in the lists", async () => {
    const region = await subscribeNewsletterAction(idle, form({ email: "ana@example.com", consent: "yes", locale: "es", region: "PV", startYear: "this-year" }));
    expect(region).toEqual({ status: "invalid" });
    const year = await subscribeNewsletterAction(idle, form({ email: "ana@example.com", consent: "yes", locale: "es", region: "MD", startYear: "2020" }));
    expect(year).toEqual({ status: "invalid" });
  });

  it("refuses a missing consent before anything is sent", async () => {
    const result = await subscribeNewsletterAction(idle, form({ email: "ana@example.com", locale: "es", region: "MD", startYear: "last-year" }));
    expect(result).toEqual({ status: "consent" });
  });

  it("refuses an unknown edition", async () => {
    const result = await subscribeNewsletterAction(idle, form({ email: "ana@example.com", consent: "yes", locale: "es", edition: "valencia" }));
    expect(result).toEqual({ status: "invalid" });
  });

  it("ignores community and registration year on a city edition", async () => {
    const result = await subscribeNewsletterAction(
      idle,
      form({ email: "ana@example.com", locale: "es", edition: "barcelona", region: "PV", startYear: "2020" }),
    );
    expect(result).toEqual({ status: "consent" });
  });

  it("refuses a missing consent on a city edition before anything is sent", async () => {
    const result = await subscribeNewsletterAction(idle, form({ email: "ana@example.com", locale: "es", edition: "madrid" }));
    expect(result).toEqual({ status: "consent" });
  });
});
