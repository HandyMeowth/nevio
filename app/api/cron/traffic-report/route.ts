import { z } from "zod";
import { cronRequestAllowed } from "@/features/account/access";
import { buildTrafficReport, trafficReportText, type SiteEventRow } from "@/features/traffic/report";
import { emailConfigured, sendEmail } from "@/lib/email/send";
import { readCronSecret } from "@/lib/env/parse";
import { legalOwner } from "@/lib/legal/owner";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const privateHeaders = { "Cache-Control": "no-store" };
const pageSize = 1000;
const maxPages = 50;

const rowSchema = z.object({
  at: z.string(),
  kind: z.enum(["view", "signup"]),
  path: z.string(),
  source: z.string(),
  landing: z.boolean(),
});

// Runs once a week. Sends the owner the anonymous counts of the public pages.
export async function GET(request: Request) {
  const cronSecret = readCronSecret(process.env) ?? "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  if (!cronRequestAllowed({ authorization: request.headers.get("authorization"), cronSecret, serviceRoleKey })) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: privateHeaders });
  }
  if (!emailConfigured()) {
    return Response.json({ sent: false, rows: 0 }, { headers: privateHeaders });
  }

  const admin = createSupabaseAdminClient();
  const now = new Date();
  const since = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000).toISOString();
  const rows: SiteEventRow[] = [];
  for (let page = 0; page < maxPages; page += 1) {
    const batch = await admin
      .from("site_events")
      .select("at, kind, path, source, landing")
      .gte("at", since)
      .order("id")
      .range(page * pageSize, page * pageSize + pageSize - 1);
    if (batch.error) {
      return Response.json({ sent: false, rows: rows.length }, { status: 500, headers: privateHeaders });
    }
    for (const row of batch.data) {
      const parsed = rowSchema.safeParse(row);
      if (parsed.success) {
        rows.push(parsed.data);
      }
    }
    if (batch.data.length < pageSize) {
      break;
    }
  }

  const sent = await sendEmail({
    to: legalOwner.email,
    subject: "NEVIO : visites et inscriptions de la semaine",
    text: trafficReportText(buildTrafficReport(rows, now)),
  });
  return Response.json({ sent, rows: rows.length }, { status: sent ? 200 : 502, headers: privateHeaders });
}
