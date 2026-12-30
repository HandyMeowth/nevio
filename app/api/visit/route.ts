import { z } from "zod";
import { recordSiteEvent } from "@/features/traffic/record";
import { cleanPath, cleanSource, countablePath, looksAutomated } from "@/features/traffic/visits";

const bodySchema = z.object({
  path: z.string().max(400),
  source: z.string().max(100),
  landing: z.boolean(),
});

const done = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

/**
 * Counts one public page opened. The request carries the page and where the visitor came from.
 * The IP address and the browser details are not read into the count, and no cookie is set.
 */
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  let sameSite = false;
  try {
    sameSite = Boolean(origin && host && new URL(origin).host === host);
  } catch {
    sameSite = false;
  }
  if (!sameSite || looksAutomated(request.headers.get("user-agent"))) {
    return done();
  }
  let parsed;
  try {
    parsed = bodySchema.safeParse(JSON.parse((await request.text()).slice(0, 2000)));
  } catch {
    return done();
  }
  if (!parsed.success) {
    return done();
  }
  const path = cleanPath(parsed.data.path);
  const source = cleanSource(parsed.data.source);
  if (!path || !source || !countablePath(path)) {
    return done();
  }
  await recordSiteEvent({ kind: "view", path, source, landing: parsed.data.landing });
  return done();
}
