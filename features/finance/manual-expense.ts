import { parseAmount } from "@/features/finance/csv/amount";
import { parseBookingDate } from "@/features/finance/csv/date";
import { categoryKind, isCategoryId } from "@/features/finance/categories";
import { isVatTreatment, type VatTreatment } from "@/features/finance/invoice-amounts";

/** A business expense typed by hand, for someone who does not import a bank file. */
export type ManualExpense = {
  bookingDate: string;
  description: string;
  /** What was paid, in cents, VAT included. Stored as a negative amount. */
  paidMinor: number;
  category: string;
  vatTreatment: VatTreatment;
};

export type ManualExpenseField = "date" | "description" | "amount" | "category" | "vat";

export type ManualExpenseRead = { ok: true; expense: ManualExpense } | { ok: false; field: ManualExpenseField };

/**
 * Reads what the form holds. Nothing is guessed: a field that does not say what it means
 * is refused rather than corrected, as every other figure in NEVIO.
 */
export function readManualExpense(input: {
  bookingDate: string;
  description: string;
  amount: string;
  category: string;
  vatTreatment: string;
}): ManualExpenseRead {
  const typed = input.bookingDate.trim();
  const bookingDate = /^\d{4}-\d{2}-\d{2}$/.test(typed) ? parseBookingDate(typed) : null;
  if (!bookingDate || bookingDate < "2026-01-01" || bookingDate > "2026-12-31") {
    return { ok: false, field: "date" };
  }
  const description = input.description.replace(/\s+/g, " ").trim();
  if (description.length === 0 || description.length > 200) {
    return { ok: false, field: "description" };
  }
  const amount = parseAmount(input.amount);
  if (!amount.ok || amount.minor <= 0) {
    return { ok: false, field: "amount" };
  }
  const category = input.category.trim();
  if (!isCategoryId(category) || (categoryKind(category) !== "expense" && category !== "social_contribution")) {
    return { ok: false, field: "category" };
  }
  const vatTreatment = input.vatTreatment.trim();
  if (!isVatTreatment(vatTreatment)) {
    return { ok: false, field: "vat" };
  }
  return { ok: true, expense: { bookingDate, description, paidMinor: amount.minor, category, vatTreatment } };
}
