import { z } from "zod";
import { parseAmount } from "@/features/finance/csv/amount";
import {
  estimateModelo130,
  modelo130UnsupportedPeriodMessage,
  type EarlierBox07,
  type Modelo130EstimateInput,
  type PriorYearActivity,
} from "@/features/taxes/modelo130";

export type Modelo130FieldErrors = Record<string, string>;

export type Modelo130FormRead =
  | { ok: true; input: Omit<Modelo130EstimateInput, "calculatedOn"> }
  | { ok: false; message: string; fieldErrors: Modelo130FieldErrors };

const formSchema = z.object({
  quarter: z.string(),
  fiscalYear: z.string(),
  income: z.string(),
  expenses: z.string(),
  simplified: z.enum(["yes", "no"], { message: "Say whether you use the simplified modality." }),
  withholdings: z.string(),
  q1Filed: z.enum(["filed", "not-filed"], { message: "Say whether quarter 1 was filed." }),
  q1Box07: z.string(),
  q2Filed: z.enum(["filed", "not-filed"], { message: "Say whether quarter 2 was filed." }),
  q2Box07: z.string(),
  q3Filed: z.enum(["filed", "not-filed"], { message: "Say whether quarter 3 was filed." }),
  q3Box07: z.string(),
  unusedNegativeResults: z.string(),
  priorYear: z.enum(["no-activity", "net-income"], { message: "Say whether you had activity in the previous year." }),
  priorYearNet: z.string(),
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

function readMoney(
  raw: string,
  field: string,
  fieldErrors: Modelo130FieldErrors,
  allowNegative: boolean,
): number | null {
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

function readFiledBox(filed: "filed" | "not-filed", raw: string, field: string, fieldErrors: Modelo130FieldErrors): EarlierBox07 | null {
  if (filed === "not-filed") {
    return { filed: false };
  }
  const minor = readMoney(raw, field, fieldErrors, true);
  if (minor === null) {
    return null;
  }
  return { filed: true, minor };
}

function wholeNumber(raw: string): number | null {
  const textValue = raw.trim();
  if (!/^-?\d+$/.test(textValue)) {
    return null;
  }
  const value = Number(textValue);
  return Number.isSafeInteger(value) ? value : null;
}

export function readModelo130Form(formData: FormData): Modelo130FormRead {
  const quarter = wholeNumber(text(formData, "quarter"));
  const fiscalYear = wholeNumber(text(formData, "fiscalYear"));
  if (quarter !== 4 || fiscalYear !== 2026) {
    return { ok: false, message: modelo130UnsupportedPeriodMessage, fieldErrors: {} };
  }

  const parsed = formSchema.safeParse({
    quarter: text(formData, "quarter"),
    fiscalYear: text(formData, "fiscalYear"),
    income: text(formData, "income"),
    expenses: text(formData, "expenses"),
    simplified: text(formData, "simplified"),
    withholdings: text(formData, "withholdings"),
    q1Filed: text(formData, "q1Filed"),
    q1Box07: text(formData, "q1Box07"),
    q2Filed: text(formData, "q2Filed"),
    q2Box07: text(formData, "q2Box07"),
    q3Filed: text(formData, "q3Filed"),
    q3Box07: text(formData, "q3Box07"),
    unusedNegativeResults: text(formData, "unusedNegativeResults"),
    priorYear: text(formData, "priorYear"),
    priorYearNet: text(formData, "priorYearNet"),
  });
  if (!parsed.success) {
    const fieldErrors: Modelo130FieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.length > 0 ? issue.path.map(String).join(".") : "form";
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return { ok: false, message: "Check the highlighted fields.", fieldErrors };
  }

  const fieldErrors: Modelo130FieldErrors = {};
  const incomeMinor = readMoney(parsed.data.income, "income", fieldErrors, false);
  const deductibleExpensesMinor = readMoney(parsed.data.expenses, "expenses", fieldErrors, false);
  const withholdingsMinor = readMoney(parsed.data.withholdings, "withholdings", fieldErrors, false);
  const unusedNegativeResultsMinor = readMoney(parsed.data.unusedNegativeResults, "unusedNegativeResults", fieldErrors, false);
  const q1 = readFiledBox(parsed.data.q1Filed, parsed.data.q1Box07, "q1Box07", fieldErrors);
  const q2 = readFiledBox(parsed.data.q2Filed, parsed.data.q2Box07, "q2Box07", fieldErrors);
  const q3 = readFiledBox(parsed.data.q3Filed, parsed.data.q3Box07, "q3Box07", fieldErrors);
  let priorYear: PriorYearActivity | null = { kind: "no-activity" };
  if (parsed.data.priorYear === "net-income") {
    const minor = readMoney(parsed.data.priorYearNet, "priorYearNet", fieldErrors, true);
    priorYear = minor === null ? null : { kind: "net-income", minor };
  }

  if (
    incomeMinor === null ||
    deductibleExpensesMinor === null ||
    withholdingsMinor === null ||
    unusedNegativeResultsMinor === null ||
    q1 === null ||
    q2 === null ||
    q3 === null ||
    priorYear === null
  ) {
    return { ok: false, message: "Check the highlighted amounts.", fieldErrors };
  }

  return {
    ok: true,
    input: {
      quarter,
      fiscalYear,
      incomeMinor,
      deductibleExpensesMinor,
      simplifiedModality: parsed.data.simplified === "yes",
      withholdingsMinor,
      earlierBox07: [q1, q2, q3],
      unusedNegativeResultsMinor,
      priorYear,
    },
  };
}

export function estimateFromForm(formData: FormData, calculatedOn: string) {
  const read = readModelo130Form(formData);
  if (!read.ok) {
    return read;
  }
  const result = estimateModelo130({ ...read.input, calculatedOn });
  if (!result.ok) {
    return { ok: false as const, message: result.message, fieldErrors: {} };
  }
  return { ok: true as const, estimate: result.estimate };
}
