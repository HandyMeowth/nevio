import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { buttonClassName } from "@/components/ui/button";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, Td, Th } from "@/components/ui/table";
import { categories, categoryLabel } from "@/features/finance/categories";
import { AccountScopeActions } from "@/features/finance/components/AccountScopeActions";
import { ActivityScopeEditor } from "@/features/finance/components/ActivityScopeEditor";
import { TaxDetailsEditor } from "@/features/finance/components/TaxDetailsEditor";
import { CategoryEditor } from "@/features/finance/components/CategoryEditor";
import { DeleteControl } from "@/features/finance/components/DeleteControl";
import { formatCalendarDate } from "@/features/finance/format";
import { formatMinor } from "@/features/finance/money";
import { FinanceStoreError, listBankAccounts, listCategorizationRules, listImportBatches, listTransactions } from "@/features/finance/services/store";
import { activityScopeLabel, activityScopes, parseTransactionQuery, transactionPageHref, transactionPageSize } from "@/features/finance/schema";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";

export const metadata: Metadata = {
  title: "Transactions",
};

export default function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{
    account?: string | string[];
    category?: string | string[];
    uncategorized?: string | string[];
    scope?: string | string[];
    from?: string | string[];
    to?: string | string[];
    q?: string | string[];
    page?: string | string[];
  }>;
}) {
  return (
    <Suspense fallback={<p className="px-5 py-8 text-sm text-muted">Loading transactions…</p>}>
      <TransactionsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function TransactionsContent({
  searchParams,
}: {
  searchParams: Promise<{
    account?: string | string[];
    category?: string | string[];
    uncategorized?: string | string[];
    scope?: string | string[];
    from?: string | string[];
    to?: string | string[];
    q?: string | string[];
    page?: string | string[];
  }>;
}) {
  const context = await requireSession("/transactions");
  const snapshot = await loadSnapshot(context);
  if (isStoreError(snapshot)) {
    return (
      <AppShell current="transactions" pathname="/transactions">
        <StoreNotice message={snapshot.message} />
      </AppShell>
    );
  }
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }

  const query = parseTransactionQuery(await searchParams);
  let accounts;
  let transactions;
  let imports;
  let rules;
  let failure: string | null = null;
  try {
    [accounts, transactions, imports, rules] = await Promise.all([
      listBankAccounts(context.supabase, context.user.id),
      listTransactions(context.supabase, context.user.id, query),
      listImportBatches(context.supabase, context.user.id),
      listCategorizationRules(context.supabase, context.user.id),
    ]);
  } catch (error) {
    if (!(error instanceof FinanceStoreError)) {
      throw error;
    }
    failure = error.message;
  }
  if (failure || !accounts || !transactions || !imports || !rules) {
    return (
      <AppShell current="transactions" pathname="/transactions" locale={snapshot.profile.preferredLanguage}>
        <Card className="p-5">
          <h1 className="text-2xl font-semibold text-navy">Transactions could not be loaded</h1>
          <p className="mt-3 text-sm leading-6 text-danger" role="alert">
            {failure ?? "The transactions could not be read."}
          </p>
        </Card>
      </AppShell>
    );
  }

  const accountNames = new Map(accounts.map((account) => [account.id, account.name]));
  const filtered = Boolean(query.accountId || query.category || query.uncategorizedOnly || query.scope || query.from || query.to || query.search);
    const pageCount = Math.max(1, Math.ceil(transactions.total / transactionPageSize));
    const first = transactions.total === 0 ? 0 : (transactions.page - 1) * transactionPageSize + 1;
    const last = Math.min(transactions.page * transactionPageSize, transactions.total);

    return (
      <AppShell current="transactions" pathname="/transactions" locale={snapshot.profile.preferredLanguage}>
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-muted">Transactions</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">Bank transactions</h1>
            <p className="mt-3 text-lg text-muted">
              Imported bank movements. A category is a bank label, not a tax classification. Totals are not shown here.
            </p>
          </div>
          <Link href="/transactions/import" className={buttonClassName("primary", "w-full sm:w-auto")}>
            Import CSV
          </Link>
        </header>

        <form method="get" action="/transactions" className="mt-8 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-5">
          <Field id="account" label="Account">
            <Select id="account" name="account" defaultValue={query.accountId ?? ""}>
              <option value="">All accounts</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field id="category" label="Category">
            <Select id="category" name="category" defaultValue={query.category ?? ""}>
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field id="scope" label="Activity">
            <Select id="scope" name="scope" defaultValue={query.scope ?? ""}>
              <option value="">All activities</option>
              {activityScopes.map((scope) => (
                <option key={scope} value={scope}>
                  {activityScopeLabel(scope)}
                </option>
              ))}
            </Select>
          </Field>
          <Field id="from" label="From">
            <Input id="from" name="from" type="date" defaultValue={query.from ?? ""} />
          </Field>
          <Field id="to" label="To">
            <Input id="to" name="to" type="date" defaultValue={query.to ?? ""} />
          </Field>
          <Field id="q" label="Search">
            <Input id="q" name="q" type="search" defaultValue={query.search ?? ""} maxLength={80} />
          </Field>
          <label className="flex min-h-11 items-center gap-2 text-sm text-ink sm:col-span-2 lg:col-span-5">
            <input type="checkbox" name="uncategorized" value="1" defaultChecked={query.uncategorizedOnly} />
            Uncategorized only
          </label>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-5">
            <Button type="submit">Apply filters</Button>
            {filtered ? (
              <Link href="/transactions" className={buttonClassName("secondary")}>
                Clear
              </Link>
            ) : null}
          </div>
          {query.message ? (
            <p className="text-sm text-danger sm:col-span-2 lg:col-span-5" role="alert">
              {query.message}
            </p>
          ) : null}
        </form>

        {accounts.length > 0 ? (
          <section className="mt-8 space-y-4" aria-labelledby="activity-scope-heading">
            <div className="max-w-2xl">
              <h2 id="activity-scope-heading" className="text-2xl font-semibold text-navy">
                Business or personal
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted">
                These actions change only the movements on that account that are still not reviewed.
              </p>
            </div>
            {accounts.map((account) => (
              <AccountScopeActions key={account.id} accountId={account.id} accountName={account.name} />
            ))}
          </section>
        ) : null}

        <section className="mt-8" aria-labelledby="transaction-list-heading">
          <h2 id="transaction-list-heading" className="text-2xl font-semibold text-navy">
            Transactions
          </h2>
          {transactions.total === 0 ? (
            <Card className="mt-4 p-5">
              <p className="text-sm leading-6 text-ink">
                {filtered ? "No transactions match these filters." : "No transactions yet. Import a CSV export from your bank."}
              </p>
            </Card>
          ) : transactions.items.length === 0 ? (
            <Card className="mt-4 space-y-3 p-5">
              <p className="text-sm leading-6 text-ink">This page is empty.</p>
              <Link href={transactionPageHref(query, 1)} className={buttonClassName("primary", "w-full sm:w-auto")}>
                Back to the first page
              </Link>
            </Card>
          ) : (
            <>
              <p className="mt-3 text-sm text-muted">
                Showing {first}–{last} of {transactions.total}.
              </p>
              <div className="mt-4">
                <Table>
                  <thead>
                    <tr>
                      <Th>Date</Th>
                      <Th>Description</Th>
                      <Th>Account</Th>
                      <Th>Category</Th>
                      <Th>Activity</Th>
                      <Th numeric>Amount</Th>
                      <Th>Action</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.items.map((item) => (
                      <tr key={item.id}>
                        <Td>{formatCalendarDate(item.bookingDate)}</Td>
                        <Td>
                          <span className="block max-w-md break-words">{item.description}</span>
                        </Td>
                        <Td>{accountNames.get(item.accountId) ?? "Account"}</Td>
                        <Td>
                          <CategoryEditor
                            key={`${item.id}:${item.category}:${item.categoryStatus}`}
                            transactionId={item.id}
                            category={item.category}
                            status={item.categoryStatus}
                          />
                        </Td>
                        <Td>
                          <ActivityScopeEditor
                            key={`${item.id}:${item.activityScope}`}
                            transactionId={item.id}
                            activityScope={item.activityScope}
                          />
                          {item.activityScope === "business" ? (
                            <TaxDetailsEditor
                              key={`${item.id}:${item.vatTreatment}:${item.withholdingPercent}`}
                              transactionId={item.id}
                              amountMinor={item.amountMinor}
                              currency={item.currency}
                              vatTreatment={item.vatTreatment}
                              withholdingPercent={item.withholdingPercent}
                            />
                          ) : null}
                        </Td>
                        <Td numeric>
                          <span className={item.amountMinor < 0 ? "text-coral-ink" : "text-sage-ink"}>
                            {formatMinor(item.amountMinor, item.currency)}
                          </span>
                        </Td>
                        <Td>
                          <DeleteControl
                            kind="transaction"
                            id={item.id}
                            label="Delete"
                            confirm="Delete this transaction? This cannot be undone."
                          />
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
              {pageCount > 1 ? (
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {transactions.page > 1 ? (
                    <Link href={transactionPageHref(query, transactions.page - 1)} className={buttonClassName("secondary")}>
                      Previous
                    </Link>
                  ) : null}
                  <p className="text-sm text-muted">
                    Page {transactions.page} of {pageCount}
                  </p>
                  {transactions.page < pageCount ? (
                    <Link href={transactionPageHref(query, transactions.page + 1)} className={buttonClassName("primary")}>
                      Next
                    </Link>
                  ) : null}
                </div>
              ) : null}
            </>
          )}
        </section>

        <section className="mt-10" aria-labelledby="rule-list-heading">
          <h2 id="rule-list-heading" className="text-2xl font-semibold text-navy">
            Your rules
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
            A rule matches when the normalized description contains its text. It is used on future imports and on transactions you have not confirmed. Deleting a rule leaves saved transactions as they are.
          </p>
          {rules.length === 0 ? (
            <Card className="mt-4 p-5">
              <p className="text-sm leading-6 text-ink">No rules yet. Save a category and apply it to similar transactions to create one.</p>
            </Card>
          ) : (
            <div className="mt-4">
              <Table>
                <thead>
                  <tr>
                    <Th>Text</Th>
                    <Th>Category</Th>
                    <Th>Action</Th>
                  </tr>
                </thead>
                <tbody>
                  {rules.map((rule) => (
                    <tr key={rule.id}>
                      <Td>
                        <span className="block max-w-md break-words">{rule.pattern}</span>
                      </Td>
                      <Td>{categoryLabel(rule.category)}</Td>
                      <Td>
                        <DeleteControl
                          kind="rule"
                          id={rule.id}
                          label="Delete rule"
                          confirm="Delete this rule? Transactions already saved stay as they are."
                        />
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </section>

        <section className="mt-10" aria-labelledby="import-list-heading">
          <h2 id="import-list-heading" className="text-2xl font-semibold text-navy">
            Imports
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted">Deleting an import removes the transactions it added. The file itself was never stored.</p>
          {imports.length === 0 ? (
            <Card className="mt-4 p-5">
              <p className="text-sm leading-6 text-ink">No imports yet.</p>
            </Card>
          ) : (
            <div className="mt-4">
              <Table>
                <thead>
                  <tr>
                    <Th>File</Th>
                    <Th>Account</Th>
                    <Th>Imported</Th>
                    <Th>Duplicates</Th>
                    <Th>Rejected</Th>
                    <Th>Action</Th>
                  </tr>
                </thead>
                <tbody>
                  {imports.map((batch) => (
                    <tr key={batch.id}>
                      <Td>
                        <span className="block max-w-xs break-words">{batch.fileName}</span>
                        <span className="mt-1 block text-xs text-muted">{formatCalendarDate(batch.createdAt)}</span>
                      </Td>
                      <Td>{accountNames.get(batch.accountId) ?? "Account"}</Td>
                      <Td>{batch.importedCount}</Td>
                      <Td>{batch.duplicateCount}</Td>
                      <Td>{batch.rejectedCount}</Td>
                      <Td>
                        <DeleteControl
                          kind="import"
                          id={batch.id}
                          label="Delete import"
                          confirm="Delete this import and the transactions it added? This cannot be undone."
                        />
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </section>
      </AppShell>
    );
}
