import { createHash, randomBytes } from "node:crypto";

/** A 256-bit token for the link. Only its hash is stored. */
export function newShareToken(): string {
  return randomBytes(32).toString("base64url");
}

export function shareTokenHash(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function isShareToken(value: string): boolean {
  return /^[A-Za-z0-9_-]{43}$/.test(value);
}
