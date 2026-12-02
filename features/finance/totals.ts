import { categories, type CategoryKind } from "@/features/finance/categories";
import { decimalToMinor } from "@/features/finance/money";

export type TotalSourceLine = {
  category: string;
  currency: string;
  total: string;
  movements: number;
};

export type CurrencyTotals = {
  currency: string;
  incomeMinor: number;
  expensesMinor: number;
  taxSocialMinor: number;
  refundsMinor: number;
  financingMinor: number;
  uncategorizedMinor: number;
  uncategorizedMovements: number;
  netCashFlowMinor: number;
};

const kindByCategory = new Map<string, CategoryKind>(categories.map((category) => [category.id, category.kind]));

function emptyTotals(currency: string): CurrencyTotals {
  return {
    currency,
    incomeMinor: 0,
    expensesMinor: 0,
    taxSocialMinor: 0,
    refundsMinor: 0,
    financingMinor: 0,
    uncategorizedMinor: 0,
    uncategorizedMovements: 0,
    netCashFlowMinor: 0,
  };
}

function normalizeDecimal(value: string): string | null {
  const match = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!match) {
    return null;
  }
  return `${match[1] ?? ""}${match[2] ?? "0"}.${(match[3] ?? "").padEnd(2, "0")}`;
}

function addMinor(current: number, next: number): number | null {
  const sum = current + next;
  return Number.isSafeInteger(sum) ? sum : null;
}

export function totalsByCurrency(lines: readonly TotalSourceLine[]): CurrencyTotals[] | null {
  const byCurrency = new Map<string, CurrencyTotals>();
  for (const line of lines) {
    if (!/^[A-Z]{3}$/.test(line.currency) || !Number.isSafeInteger(line.movements) || line.movements < 0) {
      return null;
    }
    const decimal = normalizeDecimal(line.total);
    const minor = decimal === null ? null : decimalToMinor(decimal);
    if (minor === null) {
      return null;
    }
    const row = byCurrency.get(line.currency) ?? emptyTotals(line.currency);
    byCurrency.set(line.currency, row);
    const kind = kindByCategory.get(line.category);
    if (kind === "transfer") {
      continue;
    }
    const net = addMinor(row.netCashFlowMinor, minor);
    if (net === null) {
      return null;
    }
    row.netCashFlowMinor = net;
    const bucket =
      kind === "income"
        ? "incomeMinor"
        : kind === "expense"
          ? "expensesMinor"
          : kind === "tax_social"
            ? "taxSocialMinor"
            : kind === "refund"
              ? "refundsMinor"
              : kind === "financing"
                ? "financingMinor"
                : kind === "uncategorized"
                  ? "uncategorizedMinor"
                  : null;
    if (!bucket) {
      continue;
    }
    const next = addMinor(row[bucket], minor);
    if (next === null) {
      return null;
    }
    row[bucket] = next;
    if (kind === "uncategorized") {
      const count = addMinor(row.uncategorizedMovements, line.movements);
      if (count === null) {
        return null;
      }
      row.uncategorizedMovements = count;
    }
  }
  return [...byCurrency.values()].sort((left, right) => left.currency.localeCompare(right.currency));
}
