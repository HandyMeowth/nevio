import { isIsoDate } from "@/features/taxes/rules/dates";
import { ruleStatuses, type TaxRule } from "@/features/taxes/rules/types";

export class RuleRegistryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RuleRegistryError";
  }
}

export type RuleRegistry<TValue> = {
  readonly rules: readonly TaxRule<TValue>[];
  applicable(subject: string, on: string): TaxRule<TValue> | null;
};

const openEnded = "9999-12-31";

function periodEnd(rule: TaxRule<unknown>): string {
  return rule.validTo ?? openEnded;
}

function periodsOverlap(left: TaxRule<unknown>, right: TaxRule<unknown>): boolean {
  return left.validFrom <= periodEnd(right) && right.validFrom <= periodEnd(left);
}

function requireText(value: string, label: string): void {
  if (value.trim().length === 0) {
    throw new RuleRegistryError(`${label} is empty.`);
  }
}

function requireDate(value: string, label: string): void {
  if (!isIsoDate(value)) {
    throw new RuleRegistryError(`${label} is not a calendar date.`);
  }
}

function assertRuleShape(rule: TaxRule<unknown>): void {
  requireText(rule.id, "Rule id");
  requireText(rule.subject, `Subject of rule ${rule.id}`);
  requireText(rule.version, `Version of rule ${rule.id}`);
  if (rule.jurisdiction !== "ES") {
    throw new RuleRegistryError(`Rule ${rule.id} is not a Spain rule.`);
  }
  if (!ruleStatuses.includes(rule.status)) {
    throw new RuleRegistryError(`Rule ${rule.id} has an unknown status.`);
  }
  requireDate(rule.validFrom, `validFrom of rule ${rule.id}`);
  if (rule.validTo !== null) {
    requireDate(rule.validTo, `validTo of rule ${rule.id}`);
    if (rule.validTo < rule.validFrom) {
      throw new RuleRegistryError(`Rule ${rule.id} ends before it starts.`);
    }
  }

  const published = rule.status === "reviewed" || rule.status === "active";
  if (published && rule.sources.length === 0) {
    throw new RuleRegistryError(`Rule ${rule.id} is ${rule.status} without a source.`);
  }
  if (published && rule.assumptions.length === 0) {
    throw new RuleRegistryError(`Rule ${rule.id} is ${rule.status} without an assumption.`);
  }

  for (const source of rule.sources) {
    requireText(source.title, `Source title of rule ${rule.id}`);
    requireText(source.publisher, `Source publisher of rule ${rule.id}`);
    if (!source.url.startsWith("https://")) {
      throw new RuleRegistryError(`Source URL of rule ${rule.id} is not an https URL.`);
    }
    requireDate(source.consultedOn, `Consultation date of rule ${rule.id}`);
  }
  for (const assumption of rule.assumptions) {
    requireText(assumption, `Assumption of rule ${rule.id}`);
  }
  if (rule.pendingLegalBasis) {
    requireText(rule.pendingLegalBasis.reason, `Pending legal basis of rule ${rule.id}`);
    requireDate(rule.pendingLegalBasis.recheckOn, `Recheck date of rule ${rule.id}`);
  }
}

export function createRuleRegistry<TValue>(rules: readonly TaxRule<TValue>[]): RuleRegistry<TValue> {
  const stored = rules.map((rule) => {
    assertRuleShape(rule);
    return rule;
  });

  const ids = new Set<string>();
  for (const rule of stored) {
    if (ids.has(rule.id)) {
      throw new RuleRegistryError(`Rule id ${rule.id} is registered twice.`);
    }
    ids.add(rule.id);
  }

  for (let left = 0; left < stored.length; left += 1) {
    for (let right = left + 1; right < stored.length; right += 1) {
      const a = stored[left];
      const b = stored[right];
      if (a.subject === b.subject && periodsOverlap(a, b)) {
        throw new RuleRegistryError(`Rules ${a.id} and ${b.id} overlap for subject ${a.subject}.`);
      }
    }
  }

  return {
    rules: stored,
    applicable(subject: string, on: string): TaxRule<TValue> | null {
      requireDate(on, "Lookup date");
      const matches = stored.filter((rule) => {
        if (rule.subject !== subject || rule.status === "draft") {
          return false;
        }
        if (on < rule.validFrom) {
          return false;
        }
        if (rule.validTo !== null && on > rule.validTo) {
          return false;
        }
        return true;
      });
      if (matches.length > 1) {
        throw new RuleRegistryError(`More than one rule covers ${subject} on ${on}.`);
      }
      return matches[0] ?? null;
    },
  };
}
