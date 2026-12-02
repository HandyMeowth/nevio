import { createHash, timingSafeEqual } from "node:crypto";

function digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function authorizationMatches(header: string | null, secret: string): boolean {
  return timingSafeEqual(digest(header ?? ""), digest(`Bearer ${secret}`));
}

export function cronRequestAllowed(input: { authorization: string | null; cronSecret: string; serviceRoleKey: string }): boolean {
  if (input.cronSecret.trim() === "" || input.serviceRoleKey.trim() === "") {
    return false;
  }
  return authorizationMatches(input.authorization, input.cronSecret.trim());
}
