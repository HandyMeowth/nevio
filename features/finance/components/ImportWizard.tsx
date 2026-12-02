"use client";

import { useActionState, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, describedBy } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, Td, Th } from "@/components/ui/table";
import { isDebitCreditMapping, columnMappingSchema } from "@/features/finance/csv/mapping";
import {
  createAccountAction,
  importCsvAction,
  previewCsvAction,
  type CreateAccountState,
  type ImportState,
  type PreviewState,
} from "@/features/finance/services/actions";
import { currencyName, currencyOptions } from "@/features/profile/options";

type ImportAccount = {
  id: string;
  name: string;
  currency: string;
  ibanLast4: string | null;
  mapping: unknown;
};

const idleAccount: CreateAccountState = { status: "idle", message: "", fieldErrors: {}, account: null };
const idlePreview: PreviewState = { status: "idle", message: "", headerLine: 0, columns: [], samples: [] };
const idleImport: ImportState = {
  status: "idle",
  message: "",
  importedCount: 0,
  duplicateCount: 0,
  rejectedCount: 0,
  rejected: [],
};

function Notice({ status, message }: { status: "idle" | "error" | "success" | "ready"; message: string }) {
  if (!message) {
    return null;
  }
  const tone = status === "error" ? "bg-coral-soft text-coral-ink" : "bg-sage-soft text-sage-ink";
  return (
    <p className={`rounded-control px-3 py-3 text-sm leading-6 ${tone}`} role={status === "error" ? "alert" : "status"}>
      {message}
    </p>
  );
}

function ColumnSelect({
  id,
  label,
  name,
  columns,
  value,
  onChange,
  allowEmpty,
}: {
  id: string;
  label: string;
  name: string;
  columns: string[];
  value: string;
  onChange: (value: string) => void;
  allowEmpty?: boolean;
}) {
  return (
    <Field id={id} label={label}>
      <Select id={id} name={name} value={value} onChange={(event) => onChange(event.target.value)} required={!allowEmpty}>
        <option value="">{allowEmpty ? "Not mapped" : "Choose a column"}</option>
        {columns.map((column) => (
          <option key={column} value={column}>
            {column}
          </option>
        ))}
      </Select>
    </Field>
  );
}

function keepColumn(name: string | undefined, columns: readonly string[]): string {
  return name && columns.includes(name) ? name : "";
}

function initialMapping(mapping: unknown, columns: readonly string[]) {
  const saved = columnMappingSchema.safeParse(mapping);
  if (saved.success && isDebitCreditMapping(saved.data)) {
    return {
      mode: "split" as const,
      date: keepColumn(saved.data.date, columns),
      description: keepColumn(saved.data.description, columns),
      amount: "",
      debit: keepColumn(saved.data.debit, columns),
      credit: keepColumn(saved.data.credit, columns),
      valueDate: keepColumn(saved.data.valueDate, columns),
      balance: keepColumn(saved.data.balance, columns),
    };
  }
  const amountMapping = saved.success ? saved.data : null;
  return {
    mode: "amount" as const,
    date: keepColumn(amountMapping?.date, columns),
    description: keepColumn(amountMapping?.description, columns),
    amount: keepColumn(amountMapping && "amount" in amountMapping ? amountMapping.amount : undefined, columns),
    debit: "",
    credit: "",
    valueDate: keepColumn(amountMapping?.valueDate, columns),
    balance: keepColumn(amountMapping?.balance, columns),
  };
}

function ColumnMapper({
  columns,
  mapping,
  imported,
  busy,
}: {
  columns: string[];
  mapping: unknown;
  imported: ImportState;
  busy: boolean;
}) {
  const [initial] = useState(() => initialMapping(mapping, columns));
  const [mode, setMode] = useState(initial.mode);
  const [date, setDate] = useState(initial.date);
  const [description, setDescription] = useState(initial.description);
  const [amount, setAmount] = useState(initial.amount);
  const [debit, setDebit] = useState(initial.debit);
  const [credit, setCredit] = useState(initial.credit);
  const [valueDate, setValueDate] = useState(initial.valueDate);
  const [balance, setBalance] = useState(initial.balance);

  return (
    <div className="space-y-5">
      <input type="hidden" name="amountMode" value={mode} />
      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-navy">Amount columns</legend>
        <label className="flex min-h-11 items-center gap-3 text-sm text-ink">
          <input type="radio" name="amountModeChoice" checked={mode === "amount"} onChange={() => setMode("amount")} />
          One amount column
        </label>
        <label className="flex min-h-11 items-center gap-3 text-sm text-ink">
          <input type="radio" name="amountModeChoice" checked={mode === "split"} onChange={() => setMode("split")} />
          Separate debit and credit columns
        </label>
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        <ColumnSelect id="date" label="Booking date" name="date" columns={columns} value={date} onChange={setDate} />
        <ColumnSelect id="description" label="Description" name="description" columns={columns} value={description} onChange={setDescription} />
        {mode === "split" ? (
          <>
            <ColumnSelect id="debit" label="Debit" name="debit" columns={columns} value={debit} onChange={setDebit} />
            <ColumnSelect id="credit" label="Credit" name="credit" columns={columns} value={credit} onChange={setCredit} />
          </>
        ) : (
          <ColumnSelect id="amount" label="Amount" name="amount" columns={columns} value={amount} onChange={setAmount} />
        )}
        <ColumnSelect id="valueDate" label="Value date" name="valueDate" columns={columns} value={valueDate} onChange={setValueDate} allowEmpty />
        <ColumnSelect id="balance" label="Balance" name="balance" columns={columns} value={balance} onChange={setBalance} allowEmpty />
      </div>
      <Notice status={imported.status} message={imported.message} />
      {imported.status === "success" ? (
        <div className="space-y-3 text-sm leading-6 text-ink">
          <p>
            Imported {imported.importedCount}. Duplicates skipped {imported.duplicateCount}. Rejected {imported.rejectedCount}.
          </p>
          {imported.rejected.length > 0 ? (
            <ul className="max-h-80 space-y-2 overflow-y-auto rounded-control border border-line bg-paper p-3">
              {imported.rejected.map((row, index) => (
                <li key={`${row.line}-${index}`}>
                  Line {row.line}: {row.reason}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
      <Button type="submit" data-intent="import" className="w-full sm:w-auto" disabled={busy}>
        {busy ? "Importing…" : "Import transactions"}
      </Button>
    </div>
  );
}

export function ImportWizard({ accounts, defaultCurrency }: { accounts: ImportAccount[]; defaultCurrency: string }) {
  const [created, createAction, createPending] = useActionState(createAccountAction, idleAccount);
  const [preview, previewAction, previewPending] = useActionState(previewCsvAction, idlePreview);
  const [imported, importAction, importPending] = useActionState(importCsvAction, idleImport);
  const createdAccount = created.status === "success" ? created.account : null;
  const known =
    createdAccount && !accounts.some((account) => account.id === createdAccount.id)
      ? [...accounts, { ...createdAccount, mapping: null }]
      : accounts;
  const [userPick, setUserPick] = useState<string | null>(null);
  const [seenCreateId, setSeenCreateId] = useState<string | null>(null);
  if (createdAccount && seenCreateId !== createdAccount.id) {
    setSeenCreateId(createdAccount.id);
    setUserPick(createdAccount.id);
  }
  const accountId = userPick ?? known[0]?.id ?? "";
  const selected = known.find((account) => account.id === accountId) ?? null;
  const [, startTransition] = useTransition();
  const busy = createPending || previewPending || importPending;

  // Both buttons submit this one form. The actions are called by hand, because a
  // form action resets the form when it finishes and the chosen file would be
  // lost between reading the columns and importing.
  function submitCsv(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const run = submitter?.getAttribute("data-intent") === "import" ? importAction : previewAction;
    const formData = new FormData(event.currentTarget);
    startTransition(() => run(formData));
  }

  return (
    <div className="mt-8 space-y-6">
      <Card className="space-y-5 p-5">
        <h2 className="text-2xl font-semibold text-navy">Account</h2>
        {known.length > 0 ? (
          <Field id="accountId" label="Use an account" hint="The file's amounts are stored in this account's currency.">
            <Select
              id="accountId"
              value={accountId}
              onChange={(event) => setUserPick(event.target.value)}
              aria-describedby={describedBy("accountId", "The file's amounts are stored in this account's currency.")}
            >
              {known.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name} · {account.currency}
                  {account.ibanLast4 ? ` · ${account.ibanLast4}` : ""}
                </option>
              ))}
            </Select>
          </Field>
        ) : (
          <p className="text-sm leading-6 text-muted">No bank account yet. Create one to import a file.</p>
        )}
        {selected ? (
          <p className="text-sm leading-6 text-ink">
            Transactions from the file are stored in {currencyName(selected.currency)} ({selected.currency}).
          </p>
        ) : null}
      </Card>

      <Card className="space-y-5 p-5">
        <h2 className="text-2xl font-semibold text-navy">New account</h2>
        <form action={createAction} className="space-y-5">
          <Notice status={created.status} message={created.message} />
          <Field id="name" label="Account name" error={created.fieldErrors.name}>
            <Input id="name" name="name" required maxLength={80} autoComplete="off" aria-invalid={Boolean(created.fieldErrors.name)} />
          </Field>
          <Field id="currency" label="Currency" error={created.fieldErrors.currency}>
            <Select id="currency" name="currency" defaultValue={defaultCurrency} aria-invalid={Boolean(created.fieldErrors.currency)}>
              {currencyOptions.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            id="ibanLast4"
            label="IBAN last four characters"
            hint="Optional. Never enter the full IBAN or a bank password."
            error={created.fieldErrors.ibanLast4}
          >
            <Input
              id="ibanLast4"
              name="ibanLast4"
              maxLength={4}
              autoComplete="off"
              spellCheck={false}
              aria-invalid={Boolean(created.fieldErrors.ibanLast4)}
              aria-describedby={describedBy("ibanLast4", "Optional. Never enter the full IBAN or a bank password.", created.fieldErrors.ibanLast4)}
            />
          </Field>
          <Button type="submit" className="w-full sm:w-auto" disabled={busy}>
            {createPending ? "Saving…" : "Create account"}
          </Button>
        </form>
      </Card>

      {selected ? (
        <Card className="space-y-5 p-5">
          <h2 className="text-2xl font-semibold text-navy">CSV file</h2>
          <p className="text-sm leading-6 text-muted">
            Up to 5 MB and 10,000 rows. The file is read for this import and then discarded. It is not stored.
          </p>
          <form onSubmit={submitCsv} className="space-y-5">
            <input type="hidden" name="accountId" value={selected.id} />
            <Notice status={preview.status} message={preview.message} />
            <Field id="file" label="Bank CSV" hint="Choose the export from your bank, then read its columns.">
              <Input id="file" name="file" type="file" accept=".csv,text/csv,text/plain" required />
            </Field>
            <Button type="submit" data-intent="preview" className="w-full sm:w-auto" disabled={busy}>
              {previewPending ? "Reading…" : "Read columns"}
            </Button>
            {preview.status === "ready" ? (
              <>
                <p className="text-sm leading-6 text-ink">Header on line {preview.headerLine}. Map the columns, then import.</p>
                <Table>
                  <thead>
                    <tr>
                      {preview.columns.map((column) => (
                        <Th key={column}>{column}</Th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {preview.samples.length === 0 ? (
                      <tr>
                        <Td>No example rows below the header.</Td>
                      </tr>
                    ) : (
                      preview.samples.map((sample, index) => (
                        <tr key={index}>
                          {sample.map((cell, cellIndex) => (
                            <Td key={`${index}-${cellIndex}`}>{cell}</Td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
                <ColumnMapper
                  key={`${selected.id}:${preview.headerLine}:${preview.columns.join("\u001f")}`}
                  columns={preview.columns}
                  mapping={selected.mapping}
                  imported={imported}
                  busy={importPending}
                />
              </>
            ) : null}
          </form>
        </Card>
      ) : null}
    </div>
  );
}
