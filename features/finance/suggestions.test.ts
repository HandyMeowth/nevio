import { describe, expect, it } from "vitest";
import { buildSuggestionContext, merchantTokens, suggestionChange, suggestMovement, type PendingMovement, type ReviewedMovement } from "@/features/finance/suggestions";

const pending = (overrides: Partial<PendingMovement>): PendingMovement => ({
  id: "m1",
  accountId: "a1",
  description: "Something",
  amountMinor: -2_000,
  category: "uncategorized",
  activityScope: "unreviewed",
  vatTreatment: null,
  ...overrides,
});

const reviewed = (overrides: Partial<ReviewedMovement>): ReviewedMovement => ({
  accountId: "a1",
  description: "Something",
  amountMinor: -2_000,
  category: "other_expense",
  activityScope: "business",
  vatTreatment: "rate_21",
  withholdingPercent: null,
  ...overrides,
});

describe("merchantTokens", () => {
  it("keeps the words that name the counterparty", () => {
    expect(merchantTokens("Transferencia Estudio Marina SL")).toEqual(["estudio", "marina"]);
    expect(merchantTokens("OPENAI *CHATGPT SUBSCR 4471")).toEqual(["openai", "chatgpt", "subscr"]);
    expect(merchantTokens("Pago tarjeta Mercadona Clot")).toEqual(["mercadona", "clot"]);
  });
});

describe("suggestMovement", () => {
  it("repeats the person's own choice for the same counterparty", () => {
    const context = buildSuggestionContext([reviewed({ description: "Openai", category: "telecom_software", vatTreatment: "no_vat" })]);
    expect(suggestMovement(pending({ description: "OPENAI *CHATGPT SUBSCR" }), context)).toEqual({
      category: "telecom_software",
      activityScope: "business",
      vatTreatment: "no_vat",
      source: "history",
    });
  });

  it("reuses the client's withholding on a payment received", () => {
    const context = buildSuggestionContext([
      reviewed({ description: "Transferencia Estudio Marina SL", amountMinor: 254_400, category: "client_receipt", withholdingPercent: 15 }),
    ]);
    expect(suggestMovement(pending({ description: "Transferencia Estudio Marina SL", amountMinor: 275_600 }), context)).toMatchObject({
      category: "client_receipt",
      activityScope: "business",
      vatTreatment: "rate_21",
      withholdingPercent: 15,
    });
  });

  it("proposes nothing from a counterparty split between both sides", () => {
    const context = buildSuggestionContext([
      reviewed({ description: "Amazon", activityScope: "business" }),
      reviewed({ description: "Amazon", activityScope: "personal", vatTreatment: null }),
    ]);
    expect(suggestMovement(pending({ description: "Amazon", category: "other_expense" }), context)).toBeNull();
  });

  it("knows software used for work but leaves a foreign supplier's VAT to the person", () => {
    const suggestion = suggestMovement(pending({ description: "GITHUB, INC." }), buildSuggestionContext([]));
    expect(suggestion).toEqual({ category: "telecom_software", activityScope: "business", foreignSupplier: true, source: "merchant" });
  });

  it("sets aside salary, groceries and tax payments as personal", () => {
    const context = buildSuggestionContext([]);
    expect(suggestMovement(pending({ description: "Nómina Empresa SA", amountMinor: 180_000 }), context)).toMatchObject({ category: "salary", activityScope: "personal" });
    expect(suggestMovement(pending({ description: "Mercadona" }), context)).toMatchObject({ category: "groceries", activityScope: "personal" });
    expect(suggestMovement(pending({ description: "AEAT Modelo 303", category: "tax_payment" }), context)).toMatchObject({ activityScope: "personal" });
  });

  it("proposes the self-employed contribution as business without VAT", () => {
    expect(suggestMovement(pending({ description: "TGSS cuota", category: "social_contribution" }), buildSuggestionContext([]))).toEqual({
      activityScope: "business",
      vatTreatment: "no_vat",
      source: "category",
    });
  });

  it("only fills the VAT of a business movement that lacks it", () => {
    const suggestion = suggestMovement(pending({ description: "Iberdrola", category: "energy", activityScope: "business" }), buildSuggestionContext([]));
    expect(suggestion).toEqual({ vatTreatment: "rate_21", source: "category" });
  });

  it("follows an account the person keeps for the activity", () => {
    const context = buildSuggestionContext(Array.from({ length: 5 }, (_, index) => reviewed({ description: `Proveedor ${index}` })));
    expect(suggestMovement(pending({ description: "Ferreteria Pons", category: "other_expense" }), context)).toEqual({ activityScope: "business", source: "account" });
    expect(suggestMovement(pending({ accountId: "a2", description: "Ferreteria Pons", category: "other_expense" }), context)).toBeNull();
  });

  it("never calls money coming in income because of the account, and sees own transfers", () => {
    const context = buildSuggestionContext(Array.from({ length: 5 }, (_, index) => reviewed({ description: `Proveedor ${index}` })));
    expect(suggestMovement(pending({ description: "Pro Cashback from plan", amountMinor: 365 }), context)).toBeNull();
    for (const description of ["From Compte d'épargne", "To EUR Personal", "Traspaso a cuenta de ahorro", "From EUR Savings"]) {
      expect(suggestMovement(pending({ description, amountMinor: 100_000 }), context)).toEqual({ category: "own_account_transfer", activityScope: "personal", source: "category" });
    }
    // A payment to someone else is not an own transfer.
    expect(suggestMovement(pending({ description: "To Marta Garcia", category: "other_expense" }), context)?.category).toBeUndefined();
  });

  it("has nothing to say about an unknown movement", () => {
    expect(suggestMovement(pending({ description: "Ferreteria Pons" }), buildSuggestionContext([]))).toBeNull();
  });
});

describe("suggestionChange", () => {
  it("confirms the label and clears VAT on a personal movement", () => {
    const movement = pending({ description: "Mercadona" });
    expect(suggestionChange(movement, { category: "groceries", activityScope: "personal", source: "category" })).toEqual({
      category: "groceries",
      category_status: "confirmed",
      activity_scope: "personal",
      vat_treatment: null,
      withholding_percent: null,
    });
  });

  it("never writes a withholding on a payment made", () => {
    expect(suggestionChange(pending({}), { activityScope: "business", vatTreatment: "rate_21", withholdingPercent: 15, source: "history" })).toEqual({
      activity_scope: "business",
      vat_treatment: "rate_21",
      withholding_percent: null,
    });
  });
});
