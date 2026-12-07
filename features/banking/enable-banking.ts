import "server-only";

import { createSign } from "node:crypto";
import { z } from "zod";

/**
 * Enable Banking: a licensed PSD2 account information provider. NEVIO reads bank movements
 * through it with the user's consent, given on the bank's own page. Nothing is paid or moved.
 * Configured by ENABLE_BANKING_APP_ID and ENABLE_BANKING_PRIVATE_KEY (PEM). Without them the
 * feature is hidden and the CSV import stays the way in.
 */

const apiBase = "https://api.enablebanking.com";

export class BankingError extends Error {
  /** The HTTP status or error code from Enable Banking, safe to show: it carries no data. */
  readonly code: string;
  constructor(message: string, code = "") {
    super(message);
    this.name = "BankingError";
    this.code = code;
  }
}

export type BankingConfig = { appId: string; privateKey: string };

export function readBankingConfig(env: Record<string, string | undefined> = process.env): BankingConfig | null {
  const appId = env.ENABLE_BANKING_APP_ID?.trim() ?? "";
  const privateKey = (env.ENABLE_BANKING_PRIVATE_KEY ?? "").replace(/\\n/g, "\n").trim();
  if (!/^[0-9a-f-]{36}$/i.test(appId) || !privateKey.includes("PRIVATE KEY")) {
    return null;
  }
  return { appId, privateKey };
}

function base64url(value: string | Buffer): string {
  return Buffer.from(value).toString("base64url");
}

/** The short-lived token that authorizes NEVIO's own calls: RS256, signed with the application key. */
export function bankingToken(config: BankingConfig, now = Math.floor(Date.now() / 1000)): string {
  const header = base64url(JSON.stringify({ typ: "JWT", alg: "RS256", kid: config.appId }));
  const body = base64url(JSON.stringify({ iss: "enablebanking.com", aud: "api.enablebanking.com", iat: now, exp: now + 3600 }));
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${body}`);
  return `${header}.${body}.${base64url(signer.sign(config.privateKey))}`;
}

async function call<T>(config: BankingConfig, path: string, schema: z.ZodType<T>, init?: { method?: string; body?: unknown }): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${apiBase}${path}`, {
      method: init?.method ?? "GET",
      headers: { Authorization: `Bearer ${bankingToken(config)}`, "Content-Type": "application/json" },
      body: init?.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
    });
  } catch {
    throw new BankingError("The bank connection could not be reached. Try again.");
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: unknown } | null;
    const error = typeof body?.error === "string" ? body.error.replace(/[^A-Z_]/g, "").slice(0, 40) : "";
    console.warn(JSON.stringify({ enableBanking: path.split("?")[0].replace(/[0-9a-f-]{36}/g, ":id"), status: response.status, error }));
    throw new BankingError("The bank did not answer as expected. Try again, or import a CSV file.", `${response.status}${error ? ` ${error}` : ""}`);
  }
  const parsed = schema.safeParse(await response.json().catch(() => null));
  if (!parsed.success) {
    throw new BankingError("The bank did not answer as expected. Try again, or import a CSV file.");
  }
  return parsed.data;
}

const aspspsSchema = z.object({ aspsps: z.array(z.object({ name: z.string(), country: z.string() }).passthrough()) });

/** The Spanish banks the user can pick. */
export async function listSpanishBanks(config: BankingConfig): Promise<string[]> {
  const data = await call(config, "/aspsps?country=ES&service=AIS", aspspsSchema);
  return [...new Set(data.aspsps.filter((bank) => bank.country === "ES").map((bank) => bank.name))].sort((a, b) => a.localeCompare(b, "es"));
}

/** Starts the consent on the bank's page. Read access only, for 90 days. */
export async function startBankAuthorization(
  config: BankingConfig,
  input: { bank: string; state: string; redirectUrl: string; validUntil: string; language: string },
): Promise<string> {
  const data = await call(config, "/auth", z.object({ url: z.string().url() }), {
    method: "POST",
    body: {
      access: { valid_until: input.validUntil, balances: false, transactions: true },
      aspsp: { name: input.bank, country: "ES" },
      state: input.state,
      redirect_url: input.redirectUrl,
      psu_type: "personal",
      language: input.language,
    },
  });
  return data.url;
}

const sessionSchema = z.object({
  session_id: z.string(),
  aspsp: z.object({ name: z.string() }).passthrough().optional(),
  access: z.object({ valid_until: z.string() }).passthrough().optional(),
  accounts: z.array(
    z
      .object({
        uid: z.string().optional(),
        currency: z.string(),
        cash_account_type: z.string(),
        account_id: z.object({ iban: z.string().optional() }).passthrough().optional(),
      })
      .passthrough(),
  ),
});

export type BankSession = z.infer<typeof sessionSchema>;

export async function createBankSession(config: BankingConfig, code: string): Promise<BankSession> {
  return call(config, "/sessions", sessionSchema, { method: "POST", body: { code } });
}

export const bankTransactionSchema = z
  .object({
    entry_reference: z.string().nullable().optional(),
    transaction_amount: z.object({ currency: z.string(), amount: z.string() }),
    credit_debit_indicator: z.enum(["CRDT", "DBIT"]),
    status: z.string(),
    booking_date: z.string().nullable().optional(),
    value_date: z.string().nullable().optional(),
    transaction_date: z.string().nullable().optional(),
    remittance_information: z.array(z.string()).nullable().optional(),
    creditor: z.object({ name: z.string().nullable().optional() }).passthrough().nullable().optional(),
    debtor: z.object({ name: z.string().nullable().optional() }).passthrough().nullable().optional(),
  })
  .passthrough();

export type BankTransaction = z.infer<typeof bankTransactionSchema>;

const transactionsPage = z.object({ transactions: z.array(bankTransactionSchema), continuation_key: z.string().nullable().optional() });

/** Every booked movement since the date, page by page. At most 50 pages. */
export async function readBankTransactions(config: BankingConfig, accountUid: string, dateFrom: string): Promise<BankTransaction[]> {
  const all: BankTransaction[] = [];
  let key: string | null | undefined = undefined;
  for (let page = 0; page < 50; page += 1) {
    const query = new URLSearchParams({ date_from: dateFrom });
    if (key) query.set("continuation_key", key);
    const data = await call(config, `/accounts/${encodeURIComponent(accountUid)}/transactions?${query.toString()}`, transactionsPage);
    all.push(...data.transactions);
    key = data.continuation_key;
    if (!key) break;
  }
  return all;
}

/** Ends the consent at Enable Banking. A failure is ignored: the consent then simply runs out. */
export async function closeBankSession(config: BankingConfig, sessionId: string): Promise<void> {
  try {
    await fetch(`${apiBase}/sessions/${encodeURIComponent(sessionId)}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${bankingToken(config)}` },
      cache: "no-store",
    });
  } catch {
    // The consent expires on its own.
  }
}
