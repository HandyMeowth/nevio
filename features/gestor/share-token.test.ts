import { describe, expect, it } from "vitest";
import { isShareToken, newShareToken, shareTokenHash } from "@/features/gestor/share-token";

describe("share tokens", () => {
  it("are long, url-safe and hashed to 64 hex characters", () => {
    const token = newShareToken();
    expect(isShareToken(token)).toBe(true);
    expect(shareTokenHash(token)).toMatch(/^[0-9a-f]{64}$/);
    expect(newShareToken()).not.toBe(token);
  });
  it("refuses anything else", () => {
    expect(isShareToken("abc")).toBe(false);
    expect(isShareToken("../../etc/passwd")).toBe(false);
  });
});
