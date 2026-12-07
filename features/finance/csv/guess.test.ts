import { describe, expect, it } from "vitest";
import { guessMapping } from "@/features/finance/csv/guess";

describe("guessMapping", () => {
  it("reads a classic Spanish bank file", () => {
    expect(guessMapping(["F. Operación", "F. Valor", "Concepto", "Importe", "Saldo"])).toEqual({
      mode: "amount",
      date: "F. Operación",
      description: "Concepto",
      amount: "Importe",
      debit: "",
      credit: "",
      valueDate: "F. Valor",
      balance: "Saldo",
    });
  });

  it("reads a Revolut export", () => {
    const guess = guessMapping(["Type", "Product", "Started Date", "Completed Date", "Description", "Amount", "Fee", "Currency", "State", "Balance"]);
    expect(guess).toMatchObject({ mode: "amount", date: "Completed Date", description: "Description", amount: "Amount", balance: "Balance" });
  });

  it("reads a file with debits and credits apart", () => {
    expect(guessMapping(["Fecha", "Descripción", "Cargo", "Abono", "Saldo"])).toMatchObject({ mode: "split", date: "Fecha", debit: "Cargo", credit: "Abono" });
  });

  it("leaves unknown columns to the person", () => {
    expect(guessMapping(["A", "B", "C"])).toMatchObject({ date: "", description: "", amount: "" });
  });
});
