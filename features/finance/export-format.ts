const formulaStart = /^[=+\-@\t\r]/;

export function neutralizeCsvCell(value: string, amount = false): string {
  if (amount || value === "" || !formulaStart.test(value)) {
    return value;
  }
  return `'${value}`;
}

function encodeCell(value: string, amount: boolean): string {
  const text = neutralizeCsvCell(value, amount);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}

export type CsvTransaction = {
  account_id: string;
  booking_date: string;
  value_date: string | null;
  amount: string;
  currency: string;
  original_description: string;
  normalized_description: string;
  balance_after: string | null;
  category: string;
  category_status: string;
  activity_scope: string;
  vat_treatment: string | null;
  withholding_percent: string | null;
  fingerprint: string;
};

const columns: { key: keyof CsvTransaction; amount: boolean }[] = [
  { key: "account_id", amount: false },
  { key: "booking_date", amount: false },
  { key: "value_date", amount: false },
  { key: "amount", amount: true },
  { key: "currency", amount: false },
  { key: "original_description", amount: false },
  { key: "normalized_description", amount: false },
  { key: "balance_after", amount: false },
  { key: "category", amount: false },
  { key: "category_status", amount: false },
  { key: "activity_scope", amount: false },
  { key: "vat_treatment", amount: false },
  { key: "withholding_percent", amount: false },
  { key: "fingerprint", amount: false },
];

export function transactionsToCsv(rows: readonly CsvTransaction[]): string {
  const header = columns.map((column) => column.key).join(",");
  const body = rows.map((row) =>
    columns
      .map((column) => {
        const value = row[column.key];
        return encodeCell(value ?? "", column.amount);
      })
      .join(","),
  );
  return [header, ...body].join("\n");
}
