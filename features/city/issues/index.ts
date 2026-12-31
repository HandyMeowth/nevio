import { parseCityIssue, type CityIssue } from "@/features/city/issue";
import { barcelonaExampleIssue } from "@/features/city/issues/barcelona/2027-01-07";
import type { NewsletterCity } from "@/features/news/token";

const listed: CityIssue[] = [barcelonaExampleIssue];

function checked(issue: CityIssue): CityIssue {
  const parsed = parseCityIssue(issue);
  if (!parsed) {
    throw new Error(`Invalid city issue ${issue.city} ${issue.issueDay}.`);
  }
  return parsed;
}

/** Every city issue file, validated once at load. */
export const cityIssues: readonly CityIssue[] = listed.map(checked);

export function readCityIssue(city: string, issueDay: string): CityIssue | null {
  return cityIssues.find((issue) => issue.city === city && issue.issueDay === issueDay) ?? null;
}

export function listCityIssues(city: NewsletterCity): CityIssue[] {
  return cityIssues.filter((issue) => issue.city === city);
}
