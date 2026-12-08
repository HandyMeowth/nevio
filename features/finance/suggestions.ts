import { categoryKind, isAssignableCategory, type AssignableCategoryId } from "@/features/finance/categories";
import { categorize, type UserCategorizationRule } from "@/features/finance/rules";
import type { MovementVatTreatment, VatTreatment } from "@/features/finance/invoice-amounts";

/**
 * Proposals for a movement that still needs a look: its label, business or personal, and its VAT.
 * A proposal is shown, never saved on its own. The person accepts it, one movement or all of them.
 */

export type SuggestionSource = "history" | "merchant" | "category" | "account";

export type MovementSuggestion = {
  category?: AssignableCategoryId;
  activityScope?: "business" | "personal";
  vatTreatment?: MovementVatTreatment;
  /** Only on a payment received, and only from the person's own past choices. */
  withholdingPercent?: number | null;
  source: SuggestionSource;
  /** A supplier from abroad: its invoice may carry Spanish VAT or none (reverse charge). VAT is left to the person. */
  foreignSupplier?: boolean;
};

export type PendingMovement = {
  id: string;
  accountId: string;
  description: string;
  amountMinor: number;
  category: string;
  activityScope: "unreviewed" | "business" | "personal";
  vatTreatment: MovementVatTreatment | null;
};

/** A movement the person already settled. Their choices are the first source of proposals. */
export type ReviewedMovement = {
  accountId: string;
  description: string;
  amountMinor: number;
  category: string;
  activityScope: "business" | "personal";
  vatTreatment: MovementVatTreatment | null;
  withholdingPercent: number | null;
};

const stopWords = new Set([
  "pago",
  "compra",
  "tarjeta",
  "card",
  "payment",
  "transferencia",
  "transfer",
  "trf",
  "recibo",
  "adeudo",
  "domiciliacion",
  "cargo",
  "abono",
  "sepa",
  "ref",
  "www",
  "com",
  "es",
  "de",
  "del",
  "la",
  "el",
  "en",
  "con",
  "por",
  "to",
  "from",
  "sl",
  "sa",
  "slu",
]);

/** The words that name who is on the other side, lowercased, without accents, figures or bank words. */
export function merchantTokens(description: string): string[] {
  const plain = description
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z]+/g, " ");
  return plain
    .split(" ")
    .filter((token) => token.length >= 2 && !stopWords.has(token))
    .slice(0, 3);
}

/** Same counterparty: one list of words starts the other. A lone short word is too vague to match. */
function sameMerchant(left: readonly string[], right: readonly string[]): boolean {
  const [shorter, longer] = left.length <= right.length ? [left, right] : [right, left];
  if (shorter.length === 0 || (shorter.length === 1 && shorter[0].length < 4)) {
    return false;
  }
  return shorter.every((token, index) => longer[index] === token);
}

type KnownMerchant = { pattern: string; category: AssignableCategoryId; foreign: boolean };

// Software and services an autónomo pays for their work. Foreign ones may invoice without Spanish VAT.
export const knownBusinessMerchants: readonly KnownMerchant[] = [
  { pattern: "openai", category: "telecom_software", foreign: true },
  { pattern: "chatgpt", category: "telecom_software", foreign: true },
  { pattern: "anthropic", category: "telecom_software", foreign: true },
  { pattern: "claude ai", category: "telecom_software", foreign: true },
  { pattern: "cursor", category: "telecom_software", foreign: true },
  { pattern: "github", category: "telecom_software", foreign: true },
  { pattern: "vercel", category: "telecom_software", foreign: true },
  { pattern: "supabase", category: "telecom_software", foreign: true },
  { pattern: "notion", category: "telecom_software", foreign: true },
  { pattern: "figma", category: "telecom_software", foreign: true },
  { pattern: "adobe", category: "telecom_software", foreign: true },
  { pattern: "canva", category: "telecom_software", foreign: true },
  { pattern: "google workspace", category: "telecom_software", foreign: true },
  { pattern: "gsuite", category: "telecom_software", foreign: true },
  { pattern: "google cloud", category: "telecom_software", foreign: true },
  { pattern: "microsoft", category: "telecom_software", foreign: true },
  { pattern: "amazon web services", category: "telecom_software", foreign: true },
  { pattern: "aws", category: "telecom_software", foreign: true },
  { pattern: "digitalocean", category: "telecom_software", foreign: true },
  { pattern: "hetzner", category: "telecom_software", foreign: true },
  { pattern: "cloudflare", category: "telecom_software", foreign: true },
  { pattern: "namecheap", category: "telecom_software", foreign: true },
  { pattern: "godaddy", category: "telecom_software", foreign: true },
  { pattern: "slack", category: "telecom_software", foreign: true },
  { pattern: "zoom", category: "telecom_software", foreign: true },
  { pattern: "dropbox", category: "telecom_software", foreign: true },
  { pattern: "mailchimp", category: "telecom_software", foreign: true },
  { pattern: "webflow", category: "telecom_software", foreign: true },
  { pattern: "framer", category: "telecom_software", foreign: true },
  { pattern: "apify", category: "telecom_software", foreign: true },
  { pattern: "resend", category: "telecom_software", foreign: true },
  { pattern: "hostinger", category: "telecom_software", foreign: true },
  { pattern: "ionos", category: "telecom_software", foreign: true },
  { pattern: "ovh", category: "telecom_software", foreign: true },
  { pattern: "holded", category: "telecom_software", foreign: false },
  { pattern: "gestoria", category: "professional_services", foreign: false },
  { pattern: "asesoria", category: "professional_services", foreign: false },
  { pattern: "coworking", category: "rent", foreign: false },
];

function findKnownMerchant(description: string): KnownMerchant | null {
  const words = ` ${merchantTokens(description).join(" ")} `;
  const plain = ` ${description
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z]+/g, " ")} `;
  for (const merchant of knownBusinessMerchants) {
    // A long name may run into the next word ("openaichatgpt"), a short one must stand alone.
    if (words.includes(` ${merchant.pattern} `) || plain.includes(` ${merchant.pattern} `) || (merchant.pattern.length >= 5 && plain.includes(` ${merchant.pattern}`))) {
      return merchant;
    }
  }
  return null;
}

/**
 * Money moved between the person's own accounts or pockets: "To EUR Personal", "From Compte
 * d'épargne", "Traspaso a cuenta de ahorro". It is neither income nor an expense.
 */
export function looksLikeOwnTransfer(description: string): boolean {
  const text = description.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return (
    /^(from|to|de|a|desde|hacia)\s+(eur |gbp |usd |chf )?(personal|savings|saving|pocket|vault|compte|cuenta|ahorro|hucha|mi cuenta)/.test(text) ||
    /compte d'epargne|cuenta de ahorro|traspaso (entre|a|de) (mis )?cuentas?|transferencia (entre|a) (mis )?cuentas? propias?|savings account/.test(text)
  );
}

/** Labels that point to one side whatever the account. */
const scopeByCategory: Partial<Record<AssignableCategoryId, "business" | "personal">> = {
  salary: "personal",
  groceries: "personal",
  healthcare: "personal",
  own_account_transfer: "personal",
  loan: "personal",
  tax_payment: "personal",
  social_contribution: "business",
  client_receipt: "business",
};

/** The usual VAT of a business payment by label. Left empty when it depends on the supplier. */
const vatByCategory: Partial<Record<AssignableCategoryId, VatTreatment>> = {
  social_contribution: "no_vat",
  bank_fees: "no_vat",
  insurance: "no_vat",
  energy: "rate_21",
  telecom_software: "rate_21",
  professional_services: "rate_21",
  meals: "rate_10",
};

type Decision = { category: string; activityScope: "business" | "personal"; vatTreatment: MovementVatTreatment | null; withholdingPercent: number | null };

function majority<T>(values: readonly T[], key: (value: T) => string): T | null {
  if (values.length === 0) {
    return null;
  }
  const counts = new Map<string, { value: T; count: number }>();
  for (const value of values) {
    const id = key(value);
    const seen = counts.get(id);
    counts.set(id, { value, count: (seen?.count ?? 0) + 1 });
  }
  const best = Array.from(counts.values()).sort((left, right) => right.count - left.count)[0];
  // Three out of four at least: a counterparty the person splits between both sides gets no proposal.
  return best.count * 4 >= values.length * 3 ? best.value : null;
}

export type SuggestionContext = {
  history: readonly { tokens: string[]; inflow: boolean; decision: Decision; accountId: string }[];
  accountScopes: ReadonlyMap<string, "business" | "personal">;
  userRules: readonly UserCategorizationRule[];
};

/** Prepares the person's past choices once, for every movement of the page. */
export function buildSuggestionContext(reviewed: readonly ReviewedMovement[], userRules: readonly UserCategorizationRule[] = []): SuggestionContext {
  const history = reviewed.map((row) => ({
    tokens: merchantTokens(row.description),
    inflow: row.amountMinor > 0,
    accountId: row.accountId,
    decision: { category: row.category, activityScope: row.activityScope, vatTreatment: row.vatTreatment, withholdingPercent: row.withholdingPercent },
  }));
  // An account the person uses for one side only: nine movements out of ten, five at least.
  const byAccount = new Map<string, ("business" | "personal")[]>();
  for (const row of reviewed) {
    byAccount.set(row.accountId, [...(byAccount.get(row.accountId) ?? []), row.activityScope]);
  }
  const accountScopes = new Map<string, "business" | "personal">();
  for (const [accountId, scopes] of byAccount) {
    if (scopes.length < 5) {
      continue;
    }
    const business = scopes.filter((scope) => scope === "business").length;
    if (business * 10 >= scopes.length * 9) {
      accountScopes.set(accountId, "business");
    } else if ((scopes.length - business) * 10 >= scopes.length * 9) {
      accountScopes.set(accountId, "personal");
    }
  }
  return { history, accountScopes, userRules };
}

/** What NEVIO proposes for one movement, or null when it has nothing to propose. Only missing details are proposed. */
export function suggestMovement(movement: PendingMovement, context: SuggestionContext): MovementSuggestion | null {
  if (!Number.isSafeInteger(movement.amountMinor) || movement.amountMinor === 0) {
    return null;
  }
  const inflow = movement.amountMinor > 0;
  const tokens = merchantTokens(movement.description);
  const past = context.history.filter((row) => row.inflow === inflow && sameMerchant(row.tokens, tokens)).map((row) => row.decision);
  const known = inflow ? null : findKnownMerchant(movement.description);

  const needsCategory = movement.category === "uncategorized";
  const needsScope = movement.activityScope === "unreviewed";

  let source: SuggestionSource | null = null;
  const result: Omit<MovementSuggestion, "source"> = {};

  // 1. The label.
  let category: string = movement.category;
  if (needsCategory) {
    const pastCategory = majority(
      past.filter((row) => isAssignableCategory(row.category)),
      (row) => row.category,
    );
    if (pastCategory && isAssignableCategory(pastCategory.category)) {
      result.category = pastCategory.category;
      source = "history";
    } else if (known) {
      result.category = known.category;
      source = "merchant";
    } else if (looksLikeOwnTransfer(movement.description)) {
      result.category = "own_account_transfer";
      source = "category";
    } else {
      const ruled = categorize(movement.description.toLowerCase(), movement.amountMinor, context.userRules);
      if (isAssignableCategory(ruled)) {
        result.category = ruled;
        source = "category";
      }
    }
    category = result.category ?? category;
  }

  // 2. Business or personal.
  let scope: "unreviewed" | "business" | "personal" = movement.activityScope;
  if (needsScope) {
    const pastScope = majority(past, (row) => row.activityScope);
    const byCategory = isAssignableCategory(category) ? scopeByCategory[category] : undefined;
    const byAccount = context.accountScopes.get(movement.accountId);
    if (pastScope) {
      result.activityScope = pastScope.activityScope;
      source = source ?? "history";
    } else if (known) {
      result.activityScope = "business";
      source = source ?? "merchant";
    } else if (byCategory) {
      result.activityScope = byCategory;
      source = source ?? "category";
    } else if (byAccount && !inflow && categoryKind(category) !== "transfer" && !looksLikeOwnTransfer(movement.description)) {
      // Only for payments: money coming in is income only when it is known to be, never by account alone.
      result.activityScope = byAccount;
      source = source ?? "account";
    }
    scope = result.activityScope ?? scope;
  }

  // 3. VAT, for a business movement only.
  if (scope === "business" && movement.vatTreatment === null) {
    const pastVat = majority(
      past.filter((row) => row.activityScope === "business" && row.vatTreatment !== null),
      (row) => `${row.vatTreatment}:${row.withholdingPercent ?? ""}`,
    );
    if (pastVat && pastVat.vatTreatment) {
      result.vatTreatment = pastVat.vatTreatment;
      if (inflow) {
        result.withholdingPercent = pastVat.withholdingPercent;
      }
      source = source ?? "history";
    } else if (known?.foreign) {
      result.foreignSupplier = true;
    } else if (!inflow && isAssignableCategory(category) && vatByCategory[category]) {
      result.vatTreatment = vatByCategory[category];
      source = source ?? "category";
    }
  }

  if (!source || (result.category === undefined && result.activityScope === undefined && result.vatTreatment === undefined)) {
    return null;
  }
  return { ...result, source };
}

/** The change to save when the person accepts a proposal. */
export function suggestionChange(movement: PendingMovement, suggestion: MovementSuggestion): Record<string, string | number | null> {
  const change: Record<string, string | number | null> = {};
  if (suggestion.category) {
    change.category = suggestion.category;
    change.category_status = "confirmed";
  }
  const scope = suggestion.activityScope ?? movement.activityScope;
  if (suggestion.activityScope) {
    change.activity_scope = suggestion.activityScope;
  }
  if (scope === "personal") {
    change.vat_treatment = null;
    change.withholding_percent = null;
  } else if (scope === "business" && suggestion.vatTreatment) {
    change.vat_treatment = suggestion.vatTreatment;
    change.withholding_percent = movement.amountMinor > 0 ? (suggestion.withholdingPercent ?? null) : null;
  }
  return change;
}
