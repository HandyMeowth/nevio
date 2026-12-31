import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { isCityIssueDay } from "../features/city/issue";
import { cityPreviewToken } from "../features/city/token";
import { isNewsletterCity } from "../features/news/token";
import { siteUrl } from "../lib/site";

function loadEnvLocal(): void {
  try {
    const text = readFileSync(resolve(process.cwd(), ".env.local"), "utf8");
    for (const line of text.split(/\r?\n/)) {
      const match = /^([A-Z0-9_]+)=(.*)$/.exec(line);
      if (!match || process.env[match[1]]) {
        continue;
      }
      process.env[match[1]] = match[2].trim();
    }
  } catch {
    // The process environment is enough when CRON_SECRET is already set.
  }
}

loadEnvLocal();

const city = process.argv[2] ?? "";
const issueDay = process.argv[3] ?? "";
const secret = process.env.CRON_SECRET?.trim() ?? "";

if (!isNewsletterCity(city) || !isCityIssueDay(issueDay)) {
  console.error("Usage: npx tsx scripts/city-preview-link.ts barcelona 2027-01-07");
  process.exit(1);
}
if (!secret) {
  console.error("CRON_SECRET is missing.");
  process.exit(1);
}

const token = cityPreviewToken(secret, city, issueDay);
console.log(`${siteUrl}/newsletter/${city}/${issueDay}?token=${encodeURIComponent(token)}`);
