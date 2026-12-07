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
import { categories } from "@/features/finance/categories";
import { AccountScopeActions } from "@/features/finance/components/AccountScopeActions";
import { TransactionList } from "@/features/finance/components/TransactionList";
import { TransactionFilterPills } from "@/features/finance/components/TransactionFilterPills";
import { DetailsSection } from "@/features/taxes/components/DetailsSection";
import { transactionViewText, type TransactionFilterId } from "@/lib/i18n/transaction-view";
import { ActivityScopeEditor } from "@/features/finance/components/ActivityScopeEditor";
import { TaxDetailsEditor } from "@/features/finance/components/TaxDetailsEditor";
import { SupplierEditor } from "@/features/finance/components/SupplierEditor";
import { readBankingConfig } from "@/features/banking/enable-banking";
import { syncDueConnections } from "@/features/banking/services/connections";
import { readSupplierDetails, type SupplierDetails } from "@/features/finance/services/supplier-details";
import { readSuggestions, type SuggestionList } from "@/features/finance/services/suggestions";
import { SuggestionLine, SuggestionsBanner } from "@/features/finance/components/SuggestionLine";
import { AcceptSuggestions } from "@/features/finance/components/AcceptSuggestions";
import { CategoryEditor } from "@/features/finance/components/CategoryEditor";
import { DeleteControl } from "@/features/finance/components/DeleteControl";
import { FinanceStoreError, listBankAccounts, listCategorizationRules, listImportBatches, listTransactions, readReviewQueue } from "@/features/finance/services/store";
import { ManualExpenseForm } from "@/features/finance/components/ManualExpenseForm";
import type { ReviewQueue } from "@/features/finance/review-queue";
import { activityScopes, parseTransactionQuery, transactionPageHref, transactionPageSize } from "@/features/finance/schema";
import { countDocumentsByTransaction, DocumentStoreError } from "@/features/documents/services/store";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { todayIso } from "@/features/taxes/calendar";
import { documentsText } from "@/lib/i18n/documents";
import { formatDate } from "@/lib/i18n/format";
import { uiLocale } from "@/lib/i18n/locale";
import { translateMessage } from "@/lib/i18n/messages";
import { transactionsText } from "@/lib/i18n/transactions";
import { AppLoading } from "@/components/layout/AppLoading";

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
    <Suspense fallback={<AppLoading />}>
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

  const locale = uiLocale(snapshot.profile.preferredLanguage);
  const text = transactionsText[locale];
  const t = text.page;
  const query = parseTransactionQuery(await searchParams);
  let accounts;
  let transactions;
  let imports;
  let rules;
  // Connected banks: new movements are read before the list, at most twice a day. Quiet on failure.
  await syncDueConnections(context.supabase, context.user.id, readBankingConfig());

  // A failed count only hides the queue: the movements below are still listed.
  let queue: ReviewQueue | null = null;
  let failure: string | null = null;
  try {
    [accounts, transactions, imports, rules] = await Promise.all([
      listBankAccounts(context.supabase, context.user.id),
      listTransactions(context.supabase, context.user.id, query),
      listImportBatches(context.supabase, context.user.id),
      listCategorizationRules(context.supabase, context.user.id),
    ]);
    queue = await readReviewQueue(context.supabase, context.user.id).catch(() => null);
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
          <h1 className="text-2xl font-semibold text-navy">{t.loadFailedTitle}</h1>
          <p className="mt-3 text-sm leading-6 text-danger" role="alert">
            {failure ? translateMessage(failure, locale) : t.loadFailed}
          </p>
        </Card>
      </AppShell>
    );
  }

  // A failed count does not hide the transactions: the link then reads "Add document".
  const docText = documentsText[locale];
  let documentCounts = new Map<string, number>();
  try {
    documentCounts = await countDocumentsByTransaction(
      context.supabase,
      context.user.id,
      transactions.items.map((item) => item.id),
    );
  } catch (error) {
    if (!(error instanceof DocumentStoreError)) {
      throw error;
    }
  }

  // Supplier of each business payment, for the record books. Null until the columns exist.
  let suppliers: Map<string, SupplierDetails> | null = null;
  try {
    suppliers = await readSupplierDetails(
      context.supabase,
      context.user.id,
      transactions.items.filter((item) => item.activityScope === "business" && item.amountMinor < 0).map((item) => item.id),
    );
  } catch (error) {
    if (!(error instanceof FinanceStoreError)) {
      throw error;
    }
  }

  // Proposals for the movements left to sort. A failure only hides them.
  let suggestions: SuggestionList = [];
  try {
    suggestions = await readSuggestions(context.supabase, context.user.id);
  } catch (error) {
    if (!(error instanceof FinanceStoreError)) {
      throw error;
    }
  }
  const suggestionById = new Map(suggestions.map((entry) => [entry.movement.id, entry.suggestion]));

  const v = transactionViewText[locale];
  const activeFilter: TransactionFilterId | null = query.missingVatOnly
    ? "missingVat"
    : query.uncategorizedOnly
      ? "uncategorized"
      : query.scope === "unreviewed" || query.scope === "business" || query.scope === "personal"
        ? query.accountId || query.category || query.from || query.to || query.search
          ? null
          : query.scope
        : query.accountId || query.category || query.from || query.to || query.search
          ? null
          : "all";
  const accountNames = new Map(accounts.map((account) => [account.id, account.name]));
  const filtered = Boolean(query.accountId || query.category || query.uncategorizedOnly || query.scope || query.from || query.to || query.search);
    const pageCount = Math.max(1, Math.ceil(transactions.total / transactionPageSize));
    const first = transactions.total === 0 ? 0 : (transactions.page - 1) * transactionPageSize + 1;
    const last = Math.min(transactions.page * transactionPageSize, transactions.total);

    return (
      <AppShell current="transactions" pathname="/transactions" locale={snapshot.profile.preferredLanguage}>
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{t.title}</h1>
            <p className="mt-3 text-lg text-muted">
              {t.intro}
            </p>
          </div>
          <Link href="/transactions/import" className={buttonClassName("primary", "w-full sm:w-auto")}>
            {t.importCsv}
          </Link>
        </header>

        {suggestions.length > 0 ? (
          <div className="mt-8">
            <SuggestionsBanner count={suggestions.length} locale={locale} action={<AcceptSuggestions locale={locale} count={suggestions.length} />} />
          </div>
        ) : null}

        <div className="mt-8">
          <TransactionFilterPills
            active={activeFilter}
            locale={locale}
            counts={queue ? { uncategorized: queue.uncategorized, unreviewed: queue.unreviewed, missingVat: queue.missingVat } : undefined}
            hrefs={{
              all: "/transactions",
              unreviewed: "/transactions?scope=unreviewed",
              uncategorized: "/transactions?uncategorized=1",
              missingVat: "/transactions?scope=business&vat=missing",
              business: "/transactions?scope=business",
              personal: "/transactions?scope=personal",
            }}
          />
        </div>

        <section className="mt-8" aria-labelledby="transaction-list-heading">
          <h2 id="transaction-list-heading" className="text-2xl font-semibold text-navy">
            {t.listTitle}
          </h2>
          {transactions.total === 0 ? (
            <Card className="mt-4 p-5">
              <p className="text-sm leading-6 text-ink">
                {filtered ? t.noneFiltered : t.noneYet}
              </p>
            </Card>
          ) : transactions.items.length === 0 ? (
            <Card className="mt-4 space-y-3 p-5">
              <p className="text-sm leading-6 text-ink">{t.emptyPage}</p>
              <Link href={transactionPageHref(query, 1)} className={buttonClassName("primary", "w-full sm:w-auto")}>
                {t.backFirst}
              </Link>
            </Card>
          ) : (
            <>
              <p className="mt-3 text-sm text-muted">
                {t.showing(first, last, transactions.total)}
              </p>
              <div className="mt-4">
                <TransactionList
                  locale={locale}
                  items={transactions.items.map((item) => ({
                    id: item.id,
                    bookingDate: item.bookingDate,
                    description: item.description,
                    category: item.category,
                    activityScope: item.activityScope,
                    vatTreatment: item.vatTreatment,
                    withholdingPercent: item.withholdingPercent,
                    amountMinor: item.amountMinor,
                    currency: item.currency,
                    suggestion: suggestionById.has(item.id) ? (
                      <SuggestionLine suggestion={suggestionById.get(item.id)!} locale={locale} accept={<AcceptSuggestions locale={locale} transactionId={item.id} />} />
                    ) : undefined,
                    meta: (
                      <span className="flex flex-wrap gap-x-3 text-muted">
                        <span>{accountNames.get(item.accountId) ?? t.accountFallback}</span>
                        <Link href={`/documents?transaction=${item.id}`} className="font-medium text-sage-ink underline underline-offset-2">
                          {(documentCounts.get(item.id) ?? 0) > 0 ? docText.countForTransaction(documentCounts.get(item.id) ?? 0) : docText.addForTransaction}
                        </Link>
                      </span>
                    ),
                    actions: (
                      <>
                        <CategoryEditor key={`${item.id}:${item.category}:${item.categoryStatus}`} transactionId={item.id} category={item.category} status={item.categoryStatus} locale={locale} />
                        <ActivityScopeEditor key={`${item.id}:${item.activityScope}`} transactionId={item.id} activityScope={item.activityScope} locale={locale} />
                        {item.activityScope === "business" ? (
                          <TaxDetailsEditor
                            key={`${item.id}:${item.vatTreatment}:${item.withholdingPercent}`}
                            transactionId={item.id}
                            amountMinor={item.amountMinor}
                            currency={item.currency}
                            vatTreatment={item.vatTreatment}
                            withholdingPercent={item.withholdingPercent}
                            locale={locale}
                          />
                        ) : null}
                        {suppliers && item.activityScope === "business" && item.amountMinor < 0 ? (
                          <SupplierEditor
                            key={`${item.id}:supplier:${suppliers.get(item.id)?.supplierTaxId ?? ""}:${suppliers.get(item.id)?.supplierInvoiceNumber ?? ""}`}
                            transactionId={item.id}
                            supplierTaxId={suppliers.get(item.id)?.supplierTaxId ?? null}
                            supplierInvoiceNumber={suppliers.get(item.id)?.supplierInvoiceNumber ?? null}
                            locale={locale}
                          />
                        ) : null}
                        <DeleteControl kind="transaction" id={item.id} label={t.delete} confirm={t.deleteConfirm} locale={locale} />
                      </>
                    ),
                  }))}
                />
              </div>
              {pageCount > 1 ? (
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {transactions.page > 1 ? (
                    <Link href={transactionPageHref(query, transactions.page - 1)} className={buttonClassName("secondary")}>
                      {t.previous}
                    </Link>
                  ) : null}
                  <p className="text-sm text-muted">
                    {t.pageOf(transactions.page, pageCount)}
                  </p>
                  {transactions.page < pageCount ? (
                    <Link href={transactionPageHref(query, transactions.page + 1)} className={buttonClassName("primary")}>
                      {t.next}
                    </Link>
                  ) : null}
                </div>
              ) : null}
            </>
          )}
        </section>

        <div className="mt-8 space-y-3">
          <DetailsSection id="gasto-a-mano" title={v.addExpense} hint={v.addExpenseHint}>
          <ManualExpenseForm locale={locale} today={todayIso(new Date(), snapshot.profile.timezone)} />
          </DetailsSection>
          <DetailsSection id="mas-filtros" title={v.moreFilters} hint={v.moreFiltersHint} defaultOpen={Boolean(query.accountId || query.category || query.from || query.to || query.search || query.message)}>
        <form method="get" action="/transactions" className="grid gap-4 p-2 sm:grid-cols-2 lg:grid-cols-5">
          <Field id="account" label={t.account}>
            <Select id="account" name="account" defaultValue={query.accountId ?? ""}>
              <option value="">{t.allAccounts}</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field id="category" label={t.category}>
            <Select id="category" name="category" defaultValue={query.category ?? ""}>
              <option value="">{t.allCategories}</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {text.categories[category.id] ?? category.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field id="scope" label={t.activity}>
            <Select id="scope" name="scope" defaultValue={query.scope ?? ""}>
              <option value="">{t.allActivities}</option>
              {activityScopes.map((scope) => (
                <option key={scope} value={scope}>
                  {text.scopes[scope]}
                </option>
              ))}
            </Select>
          </Field>
          <Field id="from" label={t.from}>
            <Input id="from" name="from" type="date" defaultValue={query.from ?? ""} />
          </Field>
          <Field id="to" label={t.to}>
            <Input id="to" name="to" type="date" defaultValue={query.to ?? ""} />
          </Field>
          <Field id="q" label={t.search}>
            <Input id="q" name="q" type="search" defaultValue={query.search ?? ""} maxLength={80} />
          </Field>
          {query.missingVatOnly ? <input type="hidden" name="vat" value="missing" /> : null}
          <label className="flex min-h-11 items-center gap-2 text-sm text-ink sm:col-span-2 lg:col-span-5">
            <input type="checkbox" name="uncategorized" value="1" defaultChecked={query.uncategorizedOnly} />
            {t.uncategorizedOnly}
          </label>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-5">
            <Button type="submit">{t.applyFilters}</Button>
            {filtered ? (
              <Link href="/transactions" className={buttonClassName("secondary")}>
                {t.clear}
              </Link>
            ) : null}
          </div>
          {query.message ? (
            <p className="text-sm text-danger sm:col-span-2 lg:col-span-5" role="alert">
              {translateMessage(query.message, locale)}
            </p>
          ) : null}
        </form>

          </DetailsSection>
          <DetailsSection id="cuenta-entera" title={v.wholeAccount} hint={v.wholeAccountHint}>
        {accounts.length > 0 ? (
          <section className="space-y-4 p-2" aria-labelledby="activity-scope-heading">
            <div className="max-w-2xl">
              <h2 id="activity-scope-heading" className="text-2xl font-semibold text-navy">
                {t.scopeTitle}
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted">
                {t.scopeNote}
              </p>
            </div>
            {accounts.map((account) => (
              <AccountScopeActions key={account.id} accountId={account.id} accountName={account.name} locale={locale} />
            ))}
          </section>
        ) : null}

          </DetailsSection>
        </div>

        <section className="mt-10" aria-labelledby="rule-list-heading">
          <h2 id="rule-list-heading" className="text-2xl font-semibold text-navy">
            {t.rulesTitle}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
            {t.rulesNote}
          </p>
          {rules.length === 0 ? (
            <Card className="mt-4 p-5">
              <p className="text-sm leading-6 text-ink">{t.noRules}</p>
            </Card>
          ) : (
            <div className="mt-4">
              <Table>
                <thead>
                  <tr>
                    <Th>{t.thText}</Th>
                    <Th>{t.category}</Th>
                    <Th>{t.thAction}</Th>
                  </tr>
                </thead>
                <tbody>
                  {rules.map((rule) => (
                    <tr key={rule.id}>
                      <Td>
                        <span className="block max-w-md break-words">{rule.pattern}</span>
                      </Td>
                      <Td>{text.categories[rule.category] ?? rule.category}</Td>
                      <Td>
                        <DeleteControl
                          kind="rule"
                          id={rule.id}
                          label={t.deleteRule}
                          confirm={t.deleteRuleConfirm}
                          locale={locale}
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
            {t.importsTitle}
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted">{t.importsNote}</p>
          {imports.length === 0 ? (
            <Card className="mt-4 p-5">
              <p className="text-sm leading-6 text-ink">{t.noImports}</p>
            </Card>
          ) : (
            <div className="mt-4">
              <Table>
                <thead>
                  <tr>
                    <Th>{t.thFile}</Th>
                    <Th>{t.account}</Th>
                    <Th>{t.thImported}</Th>
                    <Th>{t.thDuplicates}</Th>
                    <Th>{t.thRejected}</Th>
                    <Th>{t.thAction}</Th>
                  </tr>
                </thead>
                <tbody>
                  {imports.map((batch) => (
                    <tr key={batch.id}>
                      <Td>
                        <span className="block max-w-xs break-words">{batch.fileName}</span>
                        <span className="mt-1 block text-xs text-muted">{formatDate(batch.createdAt, locale)}</span>
                      </Td>
                      <Td>{accountNames.get(batch.accountId) ?? t.accountFallback}</Td>
                      <Td>{batch.importedCount}</Td>
                      <Td>{batch.duplicateCount}</Td>
                      <Td>{batch.rejectedCount}</Td>
                      <Td>
                        <DeleteControl
                          kind="import"
                          id={batch.id}
                          label={t.deleteImport}
                          confirm={t.deleteImportConfirm}
                          locale={locale}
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
