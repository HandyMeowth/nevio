import { connection } from "next/server";
import { readIntegrationStatus } from "@/lib/env/parse";

export async function GET() {
  await connection();
  const status = readIntegrationStatus(process.env);

  return Response.json({
    ok: true,
    service: "nevio",
    supabasePublic: status.supabasePublic,
    serviceRoleConfigured: status.serviceRoleConfigured,
    openAiConfigured: status.openAiConfigured,
  });
}
