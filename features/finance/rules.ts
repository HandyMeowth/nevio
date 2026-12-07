import { isAssignableCategory, type AssignableCategoryId, type CategoryId } from "@/features/finance/categories";

export type UserCategorizationRule = {
  pattern: string;
  category: string;
};

type RuleSign = "positive" | "negative" | "any";

type SystemRule = {
  pattern: string;
  category: AssignableCategoryId;
  sign: RuleSign;
};

// Few Spanish bank wordings. A match is a label, not a legal conclusion.
export const systemRules: readonly SystemRule[] = [
  { pattern: "nómina", category: "salary", sign: "positive" },
  { pattern: "nomina", category: "salary", sign: "positive" },
  { pattern: "salario", category: "salary", sign: "positive" },
  { pattern: "alquiler", category: "rent", sign: "negative" },
  { pattern: "iberdrola", category: "energy", sign: "negative" },
  { pattern: "endesa", category: "energy", sign: "negative" },
  { pattern: "naturgy", category: "energy", sign: "negative" },
  { pattern: "movistar", category: "telecom_software", sign: "negative" },
  { pattern: "vodafone", category: "telecom_software", sign: "negative" },
  { pattern: "renfe", category: "transport", sign: "negative" },
  { pattern: "restaurante", category: "meals", sign: "negative" },
  { pattern: "mercadona", category: "groceries", sign: "negative" },
  { pattern: "carrefour", category: "groceries", sign: "negative" },
  { pattern: "lidl", category: "groceries", sign: "negative" },
  { pattern: "aldi", category: "groceries", sign: "negative" },
  { pattern: "bonpreu", category: "groceries", sign: "negative" },
  { pattern: "caprabo", category: "groceries", sign: "negative" },
  { pattern: "eroski", category: "groceries", sign: "negative" },
  { pattern: "alcampo", category: "groceries", sign: "negative" },
  { pattern: "cabify", category: "transport", sign: "negative" },
  { pattern: "vueling", category: "transport", sign: "negative" },
  { pattern: "ryanair", category: "transport", sign: "negative" },
  { pattern: "iberia", category: "transport", sign: "negative" },
  { pattern: "farmacia", category: "healthcare", sign: "negative" },
  { pattern: "mapfre", category: "insurance", sign: "negative" },
  { pattern: "comisión de mantenimiento", category: "bank_fees", sign: "negative" },
  { pattern: "comision de mantenimiento", category: "bank_fees", sign: "negative" },
  { pattern: "comisión bancaria", category: "bank_fees", sign: "negative" },
  { pattern: "comision bancaria", category: "bank_fees", sign: "negative" },
  { pattern: "seguridad social", category: "social_contribution", sign: "negative" },
  { pattern: "tgss", category: "social_contribution", sign: "negative" },
  { pattern: "agencia tributaria", category: "tax_payment", sign: "negative" },
  { pattern: "aeat", category: "tax_payment", sign: "negative" },
  { pattern: "devolución", category: "refund", sign: "positive" },
  { pattern: "devolucion", category: "refund", sign: "positive" },
  { pattern: "hipoteca", category: "loan", sign: "any" },
  { pattern: "préstamo", category: "loan", sign: "any" },
  { pattern: "prestamo", category: "loan", sign: "any" },
];

function signMatches(sign: RuleSign, amountMinor: number): boolean {
  if (sign === "any") {
    return true;
  }
  if (!Number.isInteger(amountMinor) || amountMinor === 0) {
    return false;
  }
  return sign === "positive" ? amountMinor > 0 : amountMinor < 0;
}

function longestMatch<T extends { pattern: string }>(description: string, rules: readonly T[], accept: (rule: T) => boolean): T | null {
  let best: T | null = null;
  let bestLength = 0;
  for (const rule of rules) {
    const pattern = rule.pattern.trim().toLowerCase();
    if (pattern.length < 2 || !accept(rule) || !description.includes(pattern)) {
      continue;
    }
    if (pattern.length > bestLength) {
      best = rule;
      bestLength = pattern.length;
    }
  }
  return best;
}

export function categorize(normalizedDescription: string, amountMinor: number, userRules: readonly UserCategorizationRule[]): CategoryId {
  const description = normalizedDescription.toLowerCase();
  const userMatch = longestMatch(description, userRules, (rule) => isAssignableCategory(rule.category));
  if (userMatch && isAssignableCategory(userMatch.category)) {
    return userMatch.category;
  }
  const systemMatch = longestMatch(description, systemRules, (rule) => signMatches(rule.sign, amountMinor));
  return systemMatch?.category ?? "uncategorized";
}

export function rulePatternFromDescription(description: string): string | null {
  const collapsed = description.trim().replace(/\s+/g, " ").toLowerCase();
  const limited = Array.from(collapsed).slice(0, 120).join("").trim();
  if (limited.length < 2 || limited.length > 120 || /\s{2,}/.test(limited)) {
    return null;
  }
  return limited;
}

// Value for supabase-js `.ilike()`: LIKE wildcards in the text are escaped.
// It is not quoted. `.ilike()` sends the value as is, and quotes would be matched literally.
export function containsLikeFilter(pattern: string): string {
  const like = pattern.replace(/[\\%_]/g, (character) => `\\${character}`);
  return `%${like}%`;
}
