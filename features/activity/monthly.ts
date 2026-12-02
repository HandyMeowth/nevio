import { categoryKind } from "@/features/finance/categories";

export type ActivityRow = {
  bookingDate: string;
  amountMinor: number;
  currency: string;
  category: string;
  activityScope: "unreviewed" | "business" | "personal";
};

export type MonthFigures = {
  /** 1 to 12. */
  month: number;
  incomeMinor: number;
  expensesMinor: number;
  taxSocialMinor: number;
  /** Refunds, financing and unlabeled movements. */
  otherMinor: number;
  /** Everything except transfers between the user's own accounts. */
  netMinor: number;
  /** Receipts and payments of the movements marked as business, transfers left out. */
  businessInMinor: number;
  businessOutMinor: number;
  movements: number;
};

export type CategoryFigure = { category: string; totalMinor: number; movements: number };

export type YearActivity = {
  currency: string;
  months: MonthFigures[];
  total: Omit<MonthFigures, "month">;
  /** Expense and tax or social labels, largest outflow first. */
  outflowsByCategory: CategoryFigure[];
};

function emptyFigures(): Omit<MonthFigures, "month"> {
  return {
    incomeMinor: 0,
    expensesMinor: 0,
    taxSocialMinor: 0,
    otherMinor: 0,
    netMinor: 0,
    businessInMinor: 0,
    businessOutMinor: 0,
    movements: 0,
  };
}

function addTo(target: Omit<MonthFigures, "month">, row: ActivityRow): void {
  const kind = categoryKind(row.category);
  target.movements += 1;
  // A transfer between the user's own accounts is neither income nor an expense.
  if (kind === "transfer") {
    return;
  }
  target.netMinor += row.amountMinor;
  if (kind === "income") {
    target.incomeMinor += row.amountMinor;
  } else if (kind === "expense") {
    target.expensesMinor += row.amountMinor;
  } else if (kind === "tax_social") {
    target.taxSocialMinor += row.amountMinor;
  } else {
    target.otherMinor += row.amountMinor;
  }
  if (row.activityScope === "business") {
    if (row.amountMinor > 0) {
      target.businessInMinor += row.amountMinor;
    } else {
      target.businessOutMinor += row.amountMinor;
    }
  }
}

/**
 * Monthly figures of one calendar year, per currency, from bank movements.
 * Bank labels and bank dates only. None of these is a tax figure.
 * Rows outside the year, or with an unreadable date or amount, make the result null.
 */
export function summarizeYear(rows: readonly ActivityRow[], year: number): YearActivity[] | null {
  const byCurrency = new Map<string, YearActivity>();
  const categoriesByCurrency = new Map<string, Map<string, CategoryFigure>>();
  for (const row of rows) {
    const match = /^(\d{4})-(\d{2})-\d{2}$/.exec(row.bookingDate);
    const month = match ? Number(match[2]) : 0;
    if (!match || Number(match[1]) !== year || month < 1 || month > 12 || !Number.isSafeInteger(row.amountMinor) || !/^[A-Z]{3}$/.test(row.currency)) {
      return null;
    }
    let activity = byCurrency.get(row.currency);
    if (!activity) {
      activity = {
        currency: row.currency,
        months: Array.from({ length: 12 }, (_, index) => ({ month: index + 1, ...emptyFigures() })),
        total: emptyFigures(),
        outflowsByCategory: [],
      };
      byCurrency.set(row.currency, activity);
      categoriesByCurrency.set(row.currency, new Map());
    }
    const monthFigures = activity.months[month - 1];
    if (!monthFigures) {
      return null;
    }
    addTo(monthFigures, row);
    addTo(activity.total, row);

    const kind = categoryKind(row.category);
    if (kind === "expense" || kind === "tax_social") {
      const categories = categoriesByCurrency.get(row.currency);
      const figure = categories?.get(row.category) ?? { category: row.category, totalMinor: 0, movements: 0 };
      figure.totalMinor += row.amountMinor;
      figure.movements += 1;
      categories?.set(row.category, figure);
    }
  }

  const result = [...byCurrency.values()].sort((left, right) => left.currency.localeCompare(right.currency));
  for (const activity of result) {
    const figures = [...(categoriesByCurrency.get(activity.currency)?.values() ?? [])];
    // Outflows are negative: the most negative total is the largest outflow.
    activity.outflowsByCategory = figures.sort((left, right) => left.totalMinor - right.totalMinor || left.category.localeCompare(right.category));
    const values = [activity.total, ...activity.months].flatMap((figuresOfMonth) => [
      figuresOfMonth.incomeMinor,
      figuresOfMonth.expensesMinor,
      figuresOfMonth.taxSocialMinor,
      figuresOfMonth.otherMinor,
      figuresOfMonth.netMinor,
      figuresOfMonth.businessInMinor,
      figuresOfMonth.businessOutMinor,
    ]);
    if (!values.every((value) => Number.isSafeInteger(value))) {
      return null;
    }
  }
  return result;
}

/** The years offered on the Activity page: the current one and the two before it. */
export function activityYears(currentYear: number): number[] {
  return [currentYear, currentYear - 1, currentYear - 2];
}

export function parseActivityYear(value: string, currentYear: number): number {
  const year = /^\d{4}$/.test(value) ? Number(value) : currentYear;
  return activityYears(currentYear).includes(year) ? year : currentYear;
}
