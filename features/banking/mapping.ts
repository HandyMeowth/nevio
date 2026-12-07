import { decimalToMinor } from "@/features/finance/money";
import { normalizeDescription } from "@/features/finance/csv/normalize";
import { transactionFingerprint } from "@/features/finance/csv/fingerprint";
import type { AcceptedCsvRow } from "@/features/finance/csv/rows";

/** The parts of a bank movement NEVIO keeps. The same shape as an Enable Banking transaction. */
export type BankMovement = {
  entry_reference?: string | null;
  transaction_amount: { currency: string; amount: string };
  credit_debit_indicator: "CRDT" | "DBIT";
  status: string;
  booking_date?: string | null;
  value_date?: string | null;
  transaction_date?: string | null;
  remittance_information?: string[] | null;
  creditor?: { name?: string | null } | null;
  debtor?: { name?: string | null } | null;
};

function describe(movement: BankMovement): string {
  const remittance = (movement.remittance_information ?? []).join(" ").replace(/\s+/g, " ").trim();
  const counterparty = (movement.credit_debit_indicator === "DBIT" ? movement.creditor?.name : movement.debtor?.name)?.trim() ?? "";
  const text = [counterparty, remittance].filter(Boolean).join(" · ");
  return (text || "Bank movement").slice(0, 500);
}

/**
 * Bank movements as import rows: booked ones only, in the account currency, signed (debits
 * negative). The fingerprint is the one of the CSV import, so the same movement is never added
 * twice by two imports of the same source.
 */
export function movementsToRows(accountId: string, currency: string, movements: readonly BankMovement[]): { accepted: AcceptedCsvRow[]; skipped: number } {
  const accepted: AcceptedCsvRow[] = [];
  const occurrences = new Map<string, number>();
  let skipped = 0;
  movements.forEach((movement, index) => {
    const bookingDate = movement.booking_date ?? movement.value_date ?? movement.transaction_date ?? null;
    const absolute = decimalToMinor(movement.transaction_amount.amount.replace(/^-/, ""));
    if (movement.status !== "BOOK" || !bookingDate || !/^\d{4}-\d{2}-\d{2}$/.test(bookingDate) || movement.transaction_amount.currency !== currency || absolute === null || absolute === 0) {
      skipped += 1;
      return;
    }
    const amountMinor = movement.credit_debit_indicator === "DBIT" ? -Math.abs(absolute) : Math.abs(absolute);
    const originalDescription = describe(movement);
    const normalizedDescription = normalizeDescription(originalDescription);
    const key = `${bookingDate}|${amountMinor}|${normalizedDescription}`;
    const occurrence = (occurrences.get(key) ?? 0) + 1;
    occurrences.set(key, occurrence);
    accepted.push({
      line: index + 1,
      bookingDate,
      valueDate: movement.value_date && /^\d{4}-\d{2}-\d{2}$/.test(movement.value_date) ? movement.value_date : null,
      amountMinor,
      originalDescription,
      normalizedDescription,
      balanceMinor: null,
      fingerprint: transactionFingerprint({ accountId, bookingDate, amountMinor, normalizedDescription, occurrence }),
      raw: { source: "bank", entryReference: movement.entry_reference ?? "" },
    });
  });
  return { accepted, skipped };
}
