import { createHash } from "node:crypto";

export type FingerprintInput = {
  accountId: string;
  bookingDate: string;
  amountMinor: number;
  normalizedDescription: string;
  occurrence: number;
};

function framed(value: string): string {
  return `${Array.from(value).length}:${value}`;
}

/**
 * Account and label are length-prefixed so a pipe inside either field cannot collide with another row.
 * The five fields are account, booking date, minor units, normalized label, and same-day occurrence.
 */
export function transactionFingerprint(input: FingerprintInput): string {
  const payload = [
    framed(input.accountId),
    input.bookingDate,
    String(input.amountMinor),
    framed(input.normalizedDescription),
    String(input.occurrence),
  ].join("|");
  return createHash("sha256").update(payload, "utf8").digest("hex");
}
