import { z } from "zod";
import { parseAmount } from "@/features/finance/csv/amount";
import { estimateReta, retaUnpublishedYearMessage, type RetaEstimateInput } from "@/features/social-security/reta";

export type RetaFieldErrors = Record<string, string>;

export type RetaFormRead =
  | { ok: true; input: Omit<RetaEstimateInput, "calculatedOn"> }
  | { ok: false; message: string; fieldErrors: RetaFieldErrors };

const formSchema = z.object({
  year: z.string(),
  netIncome: z.string(),
  contributions: z.string(),
  companyPartner: z.enum(["yes", "no"], { message: "Say whether you are a company partner." }),
});

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function amountMessage(reason: "empty" | "invalid" | "ambiguous" | "overflow"): string {
  if (reason === "empty") {
    return "Enter an amount. Use 0,00 or 0.00 if there is nothing to report.";
  }
  if (reason === "ambiguous") {
    return "This amount is ambiguous. Use a format such as 1.234,56 or 1,234.56.";
  }
  if (reason === "overflow") {
    return "This amount is too large.";
  }
  return "Enter an amount such as 1234,56 or 1,234.56.";
}

function readMoney(raw: string, field: string, fieldErrors: RetaFieldErrors, allowNegative: boolean): number | null {
  const parsed = parseAmount(raw);
  if (!parsed.ok) {
    fieldErrors[field] = amountMessage(parsed.reason);
    return null;
  }
  if (!allowNegative && parsed.minor < 0) {
    fieldErrors[field] = "Enter zero or a positive amount.";
    return null;
  }
  return parsed.minor;
}

function wholeNumber(raw: string): number | null {
  const textValue = raw.trim();
  if (!/^\d+$/.test(textValue)) {
    return null;
  }
  const value = Number(textValue);
  return Number.isSafeInteger(value) ? value : null;
}

export function readRetaForm(formData: FormData): RetaFormRead {
  const year = wholeNumber(text(formData, "year"));
  if (year !== 2026) {
    return { ok: false, message: retaUnpublishedYearMessage, fieldErrors: {} };
  }

  const parsed = formSchema.safeParse({
    year: text(formData, "year"),
    netIncome: text(formData, "netIncome"),
    contributions: text(formData, "contributions"),
    companyPartner: text(formData, "companyPartner"),
  });
  if (!parsed.success) {
    const fieldErrors: RetaFieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.length > 0 ? issue.path.map(String).join(".") : "form";
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return { ok: false, message: "Check the highlighted fields.", fieldErrors };
  }

  const fieldErrors: RetaFieldErrors = {};
  const netIncomeMinor = readMoney(parsed.data.netIncome, "netIncome", fieldErrors, true);
  const contributionsMinor = readMoney(parsed.data.contributions, "contributions", fieldErrors, false);
  if (netIncomeMinor === null || contributionsMinor === null) {
    return { ok: false, message: "Check the highlighted amounts.", fieldErrors };
  }

  return {
    ok: true,
    input: {
      year,
      netIncomeMinor,
      contributionsMinor,
      companyPartner: parsed.data.companyPartner === "yes",
    },
  };
}

export function estimateFromForm(formData: FormData, calculatedOn: string) {
  const read = readRetaForm(formData);
  if (!read.ok) {
    return read;
  }
  const result = estimateReta({ ...read.input, calculatedOn });
  if (!result.ok) {
    return { ok: false as const, message: result.message, fieldErrors: {} };
  }
  return { ok: true as const, estimate: result.estimate };
}
