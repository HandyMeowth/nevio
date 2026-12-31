import { isCityIssueDay } from "@/features/city/issue";
import { readCityIssue } from "@/features/city/issues";
import { approveCityIssue } from "@/features/city/store";
import { readCityApprove } from "@/features/city/token";
import { readCronSecret } from "@/lib/env/parse";

const headers = { "Cache-Control": "no-store", "Content-Type": "text/html; charset=utf-8" };

function page(title: string, body: string, status: number): Response {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>${title}</title></head><body style="margin:0;background:#F4F1FE;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0B0B2B"><main style="max-width:560px;margin:48px auto;padding:28px;background:#fff;border:1px solid #E7E5EF;border-radius:22px"><h1 style="margin:0 0 12px;font-size:28px">${title}</h1><p style="margin:0;font-size:16px;line-height:24px">${body}</p></main></body></html>`,
    { status, headers },
  );
}

/** A valid signed link records the approval. The Thursday cron still has to send the issue. */
export async function GET(request: Request) {
  const secret = readCronSecret(process.env) ?? "";
  const approved = secret ? readCityApprove(secret, new URL(request.url).searchParams, new Date()) : null;
  if (!approved || !isCityIssueDay(approved.issueDay) || !readCityIssue(approved.city, approved.issueDay)) {
    return page("This approval link is not valid", "The link is missing, altered, or older than 72 hours.", 400);
  }
  const stored = await approveCityIssue(approved.city, approved.issueDay);
  if (!stored) {
    return page("The issue could not be approved", "Try the link again in a few minutes.", 500);
  }
  const name = approved.city === "madrid" ? "NEVIO Madrid" : "NEVIO Barcelona";
  return page("Issue approved", `${name} for ${approved.issueDay} is approved. It goes out on Thursday morning if it has not already been sent.`, 200);
}
