import { z } from "zod";
import { isCategoryId } from "@/features/finance/categories";
import { parseBookingDate } from "@/features/finance/csv/date";
import { vatTreatments, movementVatTreatments } from "@/features/finance/invoice-amounts";
import { currencyCodes } from "@/features/profile/options";

export const transactionPageSize = 50;

export type FieldErrors = Record<string, string>;

export function issueMap(error: z.ZodError): FieldErrors {
  const fieldErrors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.map(String).join(".") : "form";
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

const currencyField = z
  .string()
  .trim()
  .refine((value): value is (typeof currencyCodes)[number] => (currencyCodes as readonly string[]).includes(value), {
    message: "Select a currency.",
  });

export const createAccountSchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(80, "Use 80 characters or fewer."),
  currency: currencyField,
  ibanLast4: z
    .string()
    .trim()
    .transform((value) => value.toUpperCase())
    .refine((value) => value === "" || /^[A-Z0-9]{4}$/.test(value), {
      message: "Enter the last four characters, or leave this empty.",
    }),
});

export type CreateAccountInput = z.infer<typeof createAccountSchema>;

export function importFileName(name: string): string {
  const base = name.split(/[/\\]/).pop()?.replace(/[\u0000-\u001f]/g, "").trim() ?? "";
  const cleaned = Array.from(base).slice(0, 255).join("").trim();
  return cleaned.length > 0 ? cleaned : "statement.csv";
}

export function cleanTransactionSearch(value: string): string | null {
  const cleaned = value
    .trim()
    .replace(/[%_\\"',()]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
  return cleaned === "" ? null : cleaned;
}

function one(value: string | string[] | undefined): string {
  if (typeof value === "string") {
    return value;
  }
  if (Array.isArray(value) && typeof value[0] === "string") {
    return value[0];
  }
  return "";
}

function calendarDay(value: string): string | null {
  const text = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return null;
  }
  return parseBookingDate(text);
}

export const activityScopes = ["unreviewed", "business", "personal"] as const;

export type ActivityScope = (typeof activityScopes)[number];

export function isActivityScope(value: string): value is ActivityScope {
  return (activityScopes as readonly string[]).includes(value);
}

export function activityScopeLabel(scope: ActivityScope): string {
  if (scope === "business") {
    return "Business";
  }
  if (scope === "personal") {
    return "Personal";
  }
  return "Not reviewed";
}

export type TransactionQuery = {
  accountId: string | null;
  category: string | null;
  uncategorizedOnly: boolean;
  /** Activity movements with no VAT detail: the ones the estimates leave out. */
  missingVatOnly: boolean;
  scope: ActivityScope | null;
  from: string | null;
  to: string | null;
  search: string | null;
  page: number;
  message: string | null;
};

const accountIdField = z.string().uuid();

export function parseTransactionQuery(input: {
  account?: string | string[];
  category?: string | string[];
  uncategorized?: string | string[];
  vat?: string | string[];
  scope?: string | string[];
  from?: string | string[];
  to?: string | string[];
  q?: string | string[];
  page?: string | string[];
}): TransactionQuery {
  const account = one(input.account).trim();
  const accountId = accountIdField.safeParse(account).success ? account : null;
  const categoryText = one(input.category).trim();
  const category = isCategoryId(categoryText) ? categoryText : null;
  const uncategorizedOnly = one(input.uncategorized).trim() === "1";
  const missingVatOnly = one(input.vat).trim() === "missing";
  const scopeText = one(input.scope).trim();
  const scope = isActivityScope(scopeText) ? scopeText : null;
  const fromText = one(input.from).trim();
  const toText = one(input.to).trim();
  const from = fromText === "" ? null : calendarDay(fromText);
  const to = toText === "" ? null : calendarDay(toText);
  let message: string | null = null;
  if ((fromText !== "" && !from) || (toText !== "" && !to) || (from && to && from > to)) {
    message = "The period is invalid.";
  }
  const pageText = one(input.page).trim();
  const pageNumber = /^[1-9]\d*$/.test(pageText) ? Number(pageText) : 1;
  const page = Math.min(pageNumber, 10_000);

  return {
    accountId,
    category,
    uncategorizedOnly,
    missingVatOnly,
    scope,
    from: message ? null : from,
    to: message ? null : to,
    search: cleanTransactionSearch(one(input.q)),
    page: Number.isSafeInteger(page) ? page : 1,
    message,
  };
}

export function transactionPageHref(
  query: Pick<TransactionQuery, "accountId" | "category" | "uncategorizedOnly" | "missingVatOnly" | "scope" | "from" | "to" | "search">,
  page: number,
): string {
  const params = new URLSearchParams();
  if (query.accountId) {
    params.set("account", query.accountId);
  }
  if (query.category) {
    params.set("category", query.category);
  }
  if (query.uncategorizedOnly) {
    params.set("uncategorized", "1");
  }
  if (query.missingVatOnly) {
    params.set("vat", "missing");
  }
  if (query.scope) {
    params.set("scope", query.scope);
  }
  if (query.from) {
    params.set("from", query.from);
  }
  if (query.to) {
    params.set("to", query.to);
  }
  if (query.search) {
    params.set("q", query.search);
  }
  if (page > 1) {
    params.set("page", String(page));
  }
  const text = params.toString();
  return text === "" ? "/transactions" : `/transactions?${text}`;
}

export function batchCounters(accepted: number, rejected: number, inserted: number) {
  if (
    !Number.isInteger(accepted) ||
    !Number.isInteger(rejected) ||
    !Number.isInteger(inserted) ||
    accepted < 0 ||
    rejected < 0 ||
    inserted < 0 ||
    inserted > accepted
  ) {
    throw new Error("The import could not be saved.");
  }
  return {
    rowCount: accepted + rejected,
    importedCount: inserted,
    duplicateCount: accepted - inserted,
    rejectedCount: rejected,
  };
}

const decimalField = z.string().regex(/^-?\d+\.\d{2}$/);
const dayField = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const bankAccountRowSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  currency: z.string().regex(/^[A-Z]{3}$/),
  iban_last4: z.string().regex(/^[A-Z0-9]{4}$/).nullable(),
  csv_mapping: z.unknown().nullable(),
});

export const importBatchRowSchema = z.object({
  id: z.string().uuid(),
  account_id: z.string().uuid(),
  file_name: z.string(),
  row_count: z.number().int().nonnegative(),
  imported_count: z.number().int().nonnegative(),
  duplicate_count: z.number().int().nonnegative(),
  rejected_count: z.number().int().nonnegative(),
  created_at: z.string(),
});

export const transactionRowSchema = z
  .object({
    id: z.string().uuid(),
    account_id: z.string().uuid(),
    import_batch_id: z.string().uuid(),
    booking_date: dayField,
    amount: decimalField,
    currency: z.string().regex(/^[A-Z]{3}$/),
    original_description: z.string(),
    category: z.string().regex(/^[a-z_]{1,40}$/),
    category_status: z.enum(["uncategorized", "suggested", "confirmed"]),
    activity_scope: z.enum(activityScopes),
    vat_treatment: z.enum(movementVatTreatments).nullable(),
    withholding_percent: z.number().int().nullable(),
  })
  .refine((row) => (row.category === "uncategorized") === (row.category_status === "uncategorized"), {
    message: "The transactions could not be read.",
  });

export const categorizationRuleRowSchema = z.object({
  id: z.string().uuid(),
  pattern: z.string(),
  category: z.string().regex(/^[a-z_]{1,40}$/),
  created_at: z.string(),
});

export const transactionInsertSchema = z.object({
  user_id: z.string().uuid(),
  account_id: z.string().uuid(),
  import_batch_id: z.string().uuid(),
  booking_date: dayField,
  value_date: dayField.nullable(),
  amount: decimalField,
  currency: z.string().regex(/^[A-Z]{3}$/),
  original_description: z.string().min(1).max(500),
  normalized_description: z.string().min(1).max(500),
  balance_after: decimalField.nullable(),
  original_row: z.custom<Record<string, string>>((value) => {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return false;
    }
    return Object.entries(value).every(([key, item]) => key.length > 0 && typeof item === "string");
  }),
  fingerprint: z.string().regex(/^[0-9a-f]{64}$/),
  category: z.string().refine((value) => isCategoryId(value), { message: "The import could not be saved." }),
  category_status: z.enum(["uncategorized", "suggested"]),
}).refine((row) => (row.category === "uncategorized") === (row.category_status === "uncategorized"), {
  message: "The import could not be saved.",
});
