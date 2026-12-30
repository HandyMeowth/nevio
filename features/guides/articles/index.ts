import { selfEmployedContribution2026Spain } from "@/features/guides/articles/self-employed-contribution-2026-spain";
import { reducedContributionNewAutonomos } from "@/features/guides/articles/reduced-contribution-new-autonomos";
import { newActivityIncomeTaxReduction } from "@/features/guides/articles/new-activity-income-tax-reduction";
import { autonomoAndEmployeeAtTheSameTime } from "@/features/guides/articles/autonomo-and-employee-at-the-same-time";
import { modelo303QuarterlyVatReturn } from "@/features/guides/articles/modelo-303-quarterly-vat-return";
import { howToPayLessTaxAsAutonomoInSpain } from "@/features/guides/articles/how-to-pay-less-tax-as-autonomo-in-spain";
import { autonomoInSpainAsAForeigner } from "@/features/guides/articles/autonomo-in-spain-as-a-foreigner";
import { deductibleExpensesAutonomoSpain2026 } from "@/features/guides/articles/deductible-expenses-autonomo-spain-2026";
import { invoicingEuClientsFromSpain } from "@/features/guides/articles/invoicing-eu-clients-from-spain";
import { howToRegisterAsAutonomoInSpain } from "@/features/guides/articles/how-to-register-as-autonomo-in-spain";
import { modelo390AnnualVatSummary } from "@/features/guides/articles/modelo-390-annual-vat-summary";
import { movingToSpainFromFranceAsAutonomo } from "@/features/guides/articles/moving-to-spain-from-france-as-autonomo";
import { movingToSpainFromGermanyAsAutonomo } from "@/features/guides/articles/moving-to-spain-from-germany-as-autonomo";
import { movingToSpainFromItalyAsAutonomo } from "@/features/guides/articles/moving-to-spain-from-italy-as-autonomo";
import { movingToSpainFromTheUkAsAutonomo } from "@/features/guides/articles/moving-to-spain-from-the-uk-as-autonomo";
import { movingToSpainFromTheUsAsAutonomo } from "@/features/guides/articles/moving-to-spain-from-the-us-as-autonomo";
import { beckhamLawForAutonomosInSpain } from "@/features/guides/articles/beckham-law-for-autonomos-in-spain";
import { roiRegistrationAndViesCheckSpain } from "@/features/guides/articles/roi-registration-and-vies-check-spain";
import { retirementForAutonomosInSpain } from "@/features/guides/articles/retirement-for-autonomos-in-spain";
import type { Article } from "@/features/guides/articles/types";
import { doIHaveToRegisterAsAutonomoSmallIncome } from "@/features/guides/articles/do-i-have-to-register-as-autonomo-small-income";
import { whatAutonomosInSpainAsk2026 } from "@/features/guides/articles/what-autonomos-in-spain-ask-2026";
import { taxRefundSpainEmployees2026 } from "@/features/guides/articles/tax-refund-spain-employees-2026";
import { january2027TaxDeadlinesAutonomos } from "@/features/guides/articles/january-2027-tax-deadlines-autonomos";
import { verifactuDelayedToOctober2028 } from "@/features/guides/articles/verifactu-delayed-to-october-2028";
import { whoMustFileModelo130 } from "@/features/guides/articles/who-must-file-modelo-130";
import { rentingAHomeInSpainRules } from "@/features/guides/articles/renting-a-home-in-spain-rules";
import { empadronamientoBarcelonaMadridMalaga } from "@/features/guides/articles/empadronamiento-barcelona-madrid-malaga";
import { freeMuseumDaysBarcelonaMadridMalaga } from "@/features/guides/articles/free-museum-days-barcelona-madrid-malaga";
import { freeBusinessSupportBarcelonaMadridMalaga } from "@/features/guides/articles/free-business-support-barcelona-madrid-malaga";

export { articleCategories, type Article, type ArticleCategory } from "@/features/guides/articles/types";

/**
 * The published articles, in English only. One file per article. To publish one, add it here
 * and add its path to `indexedPaths` in `lib/site.ts`: a test checks that both lists agree.
 */
export const articles: readonly Article[] = [
  whatAutonomosInSpainAsk2026,
  doIHaveToRegisterAsAutonomoSmallIncome,
  rentingAHomeInSpainRules,
  empadronamientoBarcelonaMadridMalaga,
  freeBusinessSupportBarcelonaMadridMalaga,
  freeMuseumDaysBarcelonaMadridMalaga,
  taxRefundSpainEmployees2026,
  january2027TaxDeadlinesAutonomos,
  autonomoInSpainAsAForeigner,
  movingToSpainFromFranceAsAutonomo,
  movingToSpainFromGermanyAsAutonomo,
  movingToSpainFromItalyAsAutonomo,
  movingToSpainFromTheUkAsAutonomo,
  movingToSpainFromTheUsAsAutonomo,
  beckhamLawForAutonomosInSpain,
  howToRegisterAsAutonomoInSpain,
  modelo390AnnualVatSummary,
  whoMustFileModelo130,
  invoicingEuClientsFromSpain,
  roiRegistrationAndViesCheckSpain,
  deductibleExpensesAutonomoSpain2026,
  verifactuDelayedToOctober2028,
  retirementForAutonomosInSpain,
  howToPayLessTaxAsAutonomoInSpain,
  selfEmployedContribution2026Spain,
  reducedContributionNewAutonomos,
  newActivityIncomeTaxReduction,
  autonomoAndEmployeeAtTheSameTime,
  modelo303QuarterlyVatReturn,
];

export function articleBySlug(slug: string): Article | null {
  return articles.find((article) => article.slug === slug) ?? null;
}
