import { connection } from "next/server";
import { readCityIssue } from "@/features/city/issues";
import { listSentCityIssues } from "@/features/city/store";
import { isNewsletterCity } from "@/features/news/token";

const headers = { "Cache-Control": "no-store" };

function missing(value: string | undefined): string {
  return value ?? "";
}

/** The most recent sent city issue, for a public feed. Drafts and unsent issues stay out. */
export async function GET(request: Request) {
  await connection();
  const city = new URL(request.url).searchParams.get("city") ?? "";
  if (!isNewsletterCity(city)) {
    return Response.json({ error: "not found" }, { status: 404, headers });
  }
  const sent = await listSentCityIssues(city);
  for (const row of sent) {
    if (!row.sentAt) {
      continue;
    }
    const issue = readCityIssue(city, row.issueDay);
    if (!issue) {
      continue;
    }
    return Response.json(
      {
        city: issue.city,
        issueDay: issue.issueDay,
        subject: issue.subject,
        featured: issue.featured.map((card) => ({
          title: card.title,
          body: card.body,
          when: card.when,
          where: card.where,
          url: card.url,
          instagram: missing(card.instagram),
          contact: missing(card.contact),
        })),
        planAhead: issue.planAhead.map((card) => ({
          title: card.title,
          body: card.body,
          when: card.when,
          deadline: card.deadline,
          where: card.where,
          url: card.url,
          instagram: missing(card.instagram),
          contact: missing(card.contact),
        })),
        also: issue.also,
      },
      { headers },
    );
  }
  return Response.json({ error: "not found" }, { status: 404, headers });
}
