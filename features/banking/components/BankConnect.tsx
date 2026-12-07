import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { bankConnectText } from "@/lib/i18n/bank-connect";
import type { UiLocale } from "@/lib/i18n/locale";

export type BankOutcome = { kind: "off" | "input" | "bank" | "cancelled" | "noaccount" } | { kind: "done"; added: number; known: number };

/** Connect a bank through Enable Banking. Shown only when the connection is configured. */
export function BankConnect({
  locale,
  accounts,
  banks,
  banksError = "",
  outcome,
}: {
  locale: UiLocale;
  accounts: readonly { id: string; name: string }[];
  banks: readonly string[] | null;
  banksError?: string;
  outcome: BankOutcome | null;
}) {
  const t = bankConnectText[locale];
  return (
    <Card className="mb-8 mt-8 p-5">
      <h2 className="text-xl font-semibold text-navy">{t.title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{t.intro}</p>
      {outcome ? (
        <p className={`mt-3 text-sm leading-6 ${outcome.kind === "done" ? "text-sage-ink" : "text-danger"}`} role={outcome.kind === "done" ? "status" : "alert"}>
          {outcome.kind === "done" ? t.done(outcome.added, outcome.known) : t.outcomes[outcome.kind]}
        </p>
      ) : null}
      {accounts.length === 0 ? (
        <p className="mt-3 text-sm leading-6 text-ink">{t.noAccount}</p>
      ) : banks === null ? (
        <p className="mt-3 text-sm leading-6 text-danger">{t.listFailed}{banksError ? ` (${banksError})` : ""}</p>
      ) : (
        <form action="/api/bank/connect" method="post" className="mt-4 grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="language" value={locale} />
          <label className="block text-sm font-medium text-navy">
            {t.account}
            <Select name="accountId" className="mt-2" defaultValue={accounts[0]?.id}>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
            </Select>
          </label>
          <label className="block text-sm font-medium text-navy">
            {t.bank}
            <Select name="bank" className="mt-2" defaultValue="" required>
              <option value="" disabled>
                {t.chooseBank}
              </option>
              {banks.map((bank) => (
                <option key={bank} value={bank}>
                  {bank}
                </option>
              ))}
            </Select>
          </label>
          <div className="sm:col-span-2">
            <Button type="submit" className="bg-[#16a34a]! text-white! hover:bg-[#15803d]!">
              {t.connect}
            </Button>
            <p className="mt-2 text-xs leading-5 text-muted">{t.privacy}</p>
          </div>
        </form>
      )}
    </Card>
  );
}
