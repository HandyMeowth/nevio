import { z } from "zod";

const columnName = z.string().trim().min(1).max(200);

function distinctColumns(columns: Array<string | undefined>): boolean {
  const present = columns.filter((column): column is string => Boolean(column));
  return new Set(present).size === present.length;
}

export const amountMappingSchema = z
  .strictObject({
    date: columnName,
    description: columnName,
    amount: columnName,
    valueDate: columnName.optional(),
    balance: columnName.optional(),
  })
  .refine((mapping) => distinctColumns([mapping.date, mapping.description, mapping.amount, mapping.valueDate, mapping.balance]), {
    message: "Columns must be distinct.",
  });

export const debitCreditMappingSchema = z
  .strictObject({
    date: columnName,
    description: columnName,
    debit: columnName,
    credit: columnName,
    valueDate: columnName.optional(),
    balance: columnName.optional(),
  })
  .refine(
    (mapping) =>
      distinctColumns([
        mapping.date,
        mapping.description,
        mapping.debit,
        mapping.credit,
        mapping.valueDate,
        mapping.balance,
      ]),
    { message: "Columns must be distinct." },
  );

export const columnMappingSchema = z.union([amountMappingSchema, debitCreditMappingSchema]);

export type AmountColumnMapping = z.infer<typeof amountMappingSchema>;
export type DebitCreditColumnMapping = z.infer<typeof debitCreditMappingSchema>;
export type ColumnMapping = z.infer<typeof columnMappingSchema>;

export function isDebitCreditMapping(mapping: ColumnMapping): mapping is DebitCreditColumnMapping {
  return "debit" in mapping;
}
