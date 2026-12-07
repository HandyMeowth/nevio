import { describe, expect, it } from "vitest";
import { movementsToRows } from "@/features/banking/mapping";
import { transactionFingerprint } from "@/features/finance/csv/fingerprint";

const base = { transaction_amount: { currency: "EUR", amount: "12.10" }, status: "BOOK", booking_date: "2026-11-03" };

describe("bank movements to import rows", () => {
  it("signs debits, keeps booked movements in the account currency, and names the counterparty", () => {
    const { accepted, skipped } = movementsToRows("acc", "EUR", [
      { ...base, credit_debit_indicator: "DBIT", creditor: { name: "Movistar" }, remittance_information: ["Fibra noviembre"] },
      { ...base, credit_debit_indicator: "CRDT", transaction_amount: { currency: "EUR", amount: "1500.00" }, debtor: { name: "Estudio Marina SL" } },
      { ...base, credit_debit_indicator: "DBIT", status: "PDNG" },
      { ...base, credit_debit_indicator: "DBIT", transaction_amount: { currency: "USD", amount: "5.00" } },
    ]);
    expect(skipped).toBe(2);
    expect(accepted.map((row) => row.amountMinor)).toEqual([-1210, 150000]);
    expect(accepted[0].originalDescription).toBe("Movistar · Fibra noviembre");
    expect(accepted[1].originalDescription).toBe("Estudio Marina SL");
  });

  it("shows a name once when the bank repeats it, and keeps the first version's fingerprint", () => {
    const movement = { ...base, credit_debit_indicator: "DBIT" as const, creditor: { name: "Openai" }, remittance_information: ["Openai"] };
    const [row] = movementsToRows("acc", "EUR", [movement]).accepted;
    expect(row.originalDescription).toBe("Openai");
    expect(row.fingerprint).toBe(transactionFingerprint({ accountId: "acc", bookingDate: "2026-11-03", amountMinor: -1210, normalizedDescription: "openai · openai", occurrence: 1 }));
  });

  it("gives two identical movements of the same day different fingerprints", () => {
    const same = { ...base, credit_debit_indicator: "DBIT" as const, remittance_information: ["Cafe"] };
    const { accepted } = movementsToRows("acc", "EUR", [same, same]);
    expect(new Set(accepted.map((row) => row.fingerprint)).size).toBe(2);
  });
});
