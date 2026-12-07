import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { bankConnectText } from "@/lib/i18n/bank-connect";
import type { UiLocale } from "@/lib/i18n/locale";

export type BankOutcome = { kind: "off" | "input" | "bank" | "cancelled" | "noaccount" | "expired" | "disconnected" } | { kind: "done"; added: number; known: number };

export type ConnectionLine = { id: string; bank: string; account: string; until: string; last: string | null; expired: boolean };

/** Connect a bank through Enable Banking. Shown only when the connection is configured. */
export function BankConnect({
  locale,
  accounts,
  banks,
  banksError = "",
  outcome,
  connections = [],
}: {
  locale: UiLocale;
  accounts: readonly { id: string; name: string }[];
  banks: readonly string[] | null;
  banksError?: string;
  connections?: readonly ConnectionLine[];
  outcome: BankOutcome | null;
}) {
  const t = bankConnectText[locale];
  return (
    <Card className="mb-8 mt-8 p-5">
      <h2 className="text-xl font-semibold text-navy">{t.title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{t.intro}</p>
      {outcome ? (
        <p className={`mt-3 text-sm leading-6 ${outcome.kind === "done" || outcome.kind === "disconnected" ? "text-sage-ink" : "text-danger"}`} role={outcome.kind === "done" || outcome.kind === "disconnected" ? "status" : "alert"}>
          {outcome.kind === "done" ? t.done(outcome.added, outcome.known) : t.outcomes[outcome.kind]}
        </p>
      ) : null}
      {connections.length > 0 ? (
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-navy">{t.connected}</h3>
          <ul className="mt-2 divide-y divide-line">
            {connections.map((line) => (
              <li key={line.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className={`min-w-0 text-sm leading-6 ${line.expired ? "text-danger" : "text-ink"}`}>
                  {line.expired ? t.expiredLine(line.bank, line.account) : t.connection(line.bank, line.account, line.until, line.last)}
                </span>
                <span className="flex gap-2">
                  {line.expired ? null : (
                    <form action="/api/bank/sync" method="post">
                      <input type="hidden" name="connectionId" value={line.id} />
                      <Button type="submit" className="h-9 bg-[#16a34a]! px-3 text-white! hover:bg-[#15803d]!">
                        {t.syncNow}
                      </Button>
                    </form>
                  )}
                  <form action="/api/bank/disconnect" method="post">
                    <input type="hidden" name="connectionId" value={line.id} />
                    <Button type="submit" variant="secondary" className="h-9 px-3">
                      {t.disconnect}
                    </Button>
                  </form>
                </span>
              </li>
            ))}
          </ul>
          <p className="text-xs leading-5 text-muted">{t.auto}</p>
        </div>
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
