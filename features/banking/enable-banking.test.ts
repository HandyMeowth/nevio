import { generateKeyPairSync, createVerify } from "node:crypto";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

describe("Enable Banking token", () => {
  it("is an RS256 token with the application id, the fixed issuer and audience, and one hour of life", async () => {
    const { bankingToken, readBankingConfig } = await import("@/features/banking/enable-banking");
    const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
    const pem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
    const config = readBankingConfig({ ENABLE_BANKING_APP_ID: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee", ENABLE_BANKING_PRIVATE_KEY: pem.replace(/\n/g, "\\n") });
    expect(config).not.toBeNull();
    const token = bankingToken(config!, 1_000);
    const [header, body, signature] = token.split(".");
    expect(JSON.parse(Buffer.from(header, "base64url").toString())).toEqual({ typ: "JWT", alg: "RS256", kid: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee" });
    expect(JSON.parse(Buffer.from(body, "base64url").toString())).toEqual({ iss: "enablebanking.com", aud: "api.enablebanking.com", iat: 1_000, exp: 4_600 });
    const verifier = createVerify("RSA-SHA256");
    verifier.update(`${header}.${body}`);
    expect(verifier.verify(publicKey, Buffer.from(signature, "base64url"))).toBe(true);
  });

  it("stays off without a configuration", async () => {
    const { readBankingConfig } = await import("@/features/banking/enable-banking");
    expect(readBankingConfig({})).toBeNull();
  });
});
