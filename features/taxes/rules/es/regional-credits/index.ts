import type { CommunityId } from "@/features/taxes/communities";
import type { RegionalCreditsValue } from "@/features/taxes/regional-credits";
import { regionalCreditsAn2026 } from "@/features/taxes/rules/es/regional-credits/an";
import { regionalCreditsAr2026 } from "@/features/taxes/rules/es/regional-credits/ar";
import { regionalCreditsAs2026 } from "@/features/taxes/rules/es/regional-credits/as";
import { regionalCreditsCb2026 } from "@/features/taxes/rules/es/regional-credits/cb";
import { regionalCreditsCl2026 } from "@/features/taxes/rules/es/regional-credits/cl";
import { regionalCreditsCm2026 } from "@/features/taxes/rules/es/regional-credits/cm";
import { regionalCreditsCn2026 } from "@/features/taxes/rules/es/regional-credits/cn";
import { regionalCreditsCt2026 } from "@/features/taxes/rules/es/regional-credits/ct";
import { regionalCreditsEx2026 } from "@/features/taxes/rules/es/regional-credits/ex";
import { regionalCreditsGa2026 } from "@/features/taxes/rules/es/regional-credits/ga";
import { regionalCreditsIb2026 } from "@/features/taxes/rules/es/regional-credits/ib";
import { regionalCreditsMc2026 } from "@/features/taxes/rules/es/regional-credits/mc";
import { regionalCreditsMd2026 } from "@/features/taxes/rules/es/regional-credits/md";
import { regionalCreditsRi2026 } from "@/features/taxes/rules/es/regional-credits/ri";
import { regionalCreditsVc2026 } from "@/features/taxes/rules/es/regional-credits/vc";
import type { TaxRule } from "@/features/taxes/rules/types";

/** One rule per community, added as each community's manual pages are read. A community not here has no list yet. */
export const regionalCredits2026: Partial<Record<CommunityId, TaxRule<RegionalCreditsValue>>> = {
  AN: regionalCreditsAn2026,
  AR: regionalCreditsAr2026,
  AS: regionalCreditsAs2026,
  CB: regionalCreditsCb2026,
  CL: regionalCreditsCl2026,
  CM: regionalCreditsCm2026,
  CN: regionalCreditsCn2026,
  CT: regionalCreditsCt2026,
  EX: regionalCreditsEx2026,
  GA: regionalCreditsGa2026,
  IB: regionalCreditsIb2026,
  MC: regionalCreditsMc2026,
  MD: regionalCreditsMd2026,
  RI: regionalCreditsRi2026,
  VC: regionalCreditsVc2026,
};

export const regionalCreditRules2026: readonly TaxRule<RegionalCreditsValue>[] = Object.values(regionalCredits2026);

/** The community's list for that day. Null when NEVIO has none, or outside the rule's window: it lists nothing rather than guess. */
export function regionalCreditsOn(community: CommunityId | null | undefined, on: string): TaxRule<RegionalCreditsValue> | null {
  const rule = community ? regionalCredits2026[community] : undefined;
  if (!rule || rule.status === "draft" || rule.status === "superseded") {
    return null;
  }
  return rule.validFrom <= on && (rule.validTo === null || on <= rule.validTo) ? rule : null;
}
