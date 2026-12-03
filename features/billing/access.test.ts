import { describe, expect, it } from "vitest";
import { freeAccessEmails } from "@/features/billing/access";

describe("freeAccessEmails", () => {
  it("reads a comma-separated list, without case or spaces", () => {
    expect([...freeAccessEmails(" Ana@Example.com, luis@example.com ,, ")]).toEqual(["ana@example.com", "luis@example.com"]);
  });

  it("is empty when the setting is missing or holds no address", () => {
    expect(freeAccessEmails(undefined).size).toBe(0);
    expect(freeAccessEmails("yes, *").size).toBe(0);
  });
});
