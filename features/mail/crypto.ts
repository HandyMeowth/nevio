import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

/** The 32-byte key from MAIL_TOKEN_KEY (base64). Null when it is missing or not 32 bytes. */
export function readTokenKey(raw: string | undefined): Buffer | null {
  const key = Buffer.from((raw ?? "").trim(), "base64");
  return key.length === 32 ? key : null;
}

/** AES-256-GCM. The result is "v1.<iv>.<tag>.<data>", each part base64url. */
export function sealToken(plain: string, key: Buffer): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return ["v1", iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), data.toString("base64url")].join(".");
}

/** Null when the text was not sealed with this key or was altered. */
export function openToken(sealed: string, key: Buffer): string | null {
  const [version, iv, tag, data] = sealed.split(".");
  if (version !== "v1" || !iv || !tag || !data) return null;
  try {
    const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(iv, "base64url"));
    decipher.setAuthTag(Buffer.from(tag, "base64url"));
    return Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}
