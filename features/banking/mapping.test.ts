import { describe, expect, it } from "vitest";
import { movementsToRows } from "@/features/banking/mapping";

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

  it("gives two identical movements of the same day different fingerprints", () => {
    const same = { ...base, credit_debit_indicator: "DBIT" as const, remittance_information: ["Cafe"] };
    const { accepted } = movementsToRows("acc", "EUR", [same, same]);
    expect(new Set(accepted.map((row) => row.fingerprint)).size).toBe(2);
  });
});
