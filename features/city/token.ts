import { createHmac, timingSafeEqual } from "node:crypto";
import { isCityIssueDay } from "@/features/city/issue";
import { isNewsletterCity, type NewsletterCity } from "@/features/news/token";

/** An approval link is valid this long. */
export const cityApproveHours = 72;

function signedEqual(expected: string, given: string): boolean {
  const left = Buffer.from(expected);
  const right = Buffer.from(given);
  return left.length === right.length && timingSafeEqual(left, right);
}

function previewSignature(secret: string, city: NewsletterCity, issueDay: string): string {
  return createHmac("sha256", secret).update(`city-preview:${city}:${issueDay}`).digest("base64url");
}

function approveSignature(secret: string, city: NewsletterCity, issueDay: string, expires: number): string {
  return createHmac("sha256", secret).update(`city-approve:${city}:${issueDay}:${expires}`).digest("base64url");
}

export function cityPreviewToken(secret: string, city: NewsletterCity, issueDay: string): string {
  return previewSignature(secret, city, issueDay);
}

export function readCityPreviewToken(secret: string, city: string, issueDay: string, token: string): boolean {
  if (!secret || !isNewsletterCity(city) || !isCityIssueDay(issueDay) || !token) {
    return false;
  }
  return signedEqual(previewSignature(secret, city, issueDay), token);
}

export function cityApproveQuery(secret: string, city: NewsletterCity, issueDay: string, now: Date): URLSearchParams {
  const expires = Math.floor(now.getTime() / 1000) + cityApproveHours * 3600;
  return new URLSearchParams({
    city,
    issue: issueDay,
    x: String(expires),
    s: approveSignature(secret, city, issueDay, expires),
  });
}

export function readCityApprove(secret: string, query: URLSearchParams, now: Date): { city: NewsletterCity; issueDay: string } | null {
  const city = query.get("city") ?? "";
  const issueDay = query.get("issue") ?? "";
  const expires = Number(query.get("x"));
  const given = query.get("s") ?? "";
  if (!secret || !isNewsletterCity(city) || !isCityIssueDay(issueDay) || !Number.isInteger(expires) || expires < now.getTime() / 1000) {
    return null;
  }
  if (!signedEqual(approveSignature(secret, city, issueDay, expires), given)) {
    return null;
  }
  return { city, issueDay };
}
