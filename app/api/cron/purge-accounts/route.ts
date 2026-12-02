import { cronRequestAllowed } from "@/features/account/access";
import { purgeBefore } from "@/features/account/deletion";
import { readCronSecret } from "@/lib/env/parse";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { z } from "zod";

const privateHeaders = { "Cache-Control": "no-store" };
const pageSize = 50;

const dueAccountSchema = z.object({
  id: z.string().uuid(),
  deletion_requested_at: z.string(),
});

type AdminClient = ReturnType<typeof createSupabaseAdminClient>;

/** Removes every file in the user's folder of the documents bucket. False when something is left. */
async function eraseDocuments(admin: AdminClient, userId: string): Promise<boolean> {
  const files = admin.storage.from("documents");
  for (let round = 0; round < 20; round += 1) {
    const listed = await files.list(userId, { limit: 1000 });
    if (listed.error) {
      return false;
    }
    if (listed.data.length === 0) {
      return true;
    }
    const removed = await files.remove(listed.data.map((file) => `${userId}/${file.name}`));
    if (removed.error) {
      return false;
    }
  }
  return false;
}

function counters(found: number, deleted: number, failed: number, status = 200) {
  const body = { found, deleted, failed };
  console.info(JSON.stringify(body));
  return Response.json(body, { status, headers: privateHeaders });
}

export async function GET(request: Request) {
  const cronSecret = readCronSecret(process.env) ?? "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  if (
    !cronRequestAllowed({
      authorization: request.headers.get("authorization"),
      cronSecret,
      serviceRoleKey,
    })
  ) {
    return Response.json({ ok: false }, { status: 401, headers: privateHeaders });
  }

  let admin;
  try {
    admin = createSupabaseAdminClient();
  } catch {
    return Response.json({ ok: false }, { status: 401, headers: privateHeaders });
  }

  const cutoff = purgeBefore(new Date());
  const due = await admin
    .from("profiles")
    .select("id, deletion_requested_at")
    .lt("deletion_requested_at", cutoff)
    .order("deletion_requested_at", { ascending: true })
    .limit(pageSize);
  const rows = z.array(dueAccountSchema).safeParse(due.data ?? []);
  if (due.error || !rows.success) {
    return counters(0, 0, 0, 500);
  }

  let deleted = 0;
  let failed = 0;
  for (const account of rows.data) {
    try {
      // Read the row again right before erasing: the person may have pressed
      // "Keep my account" since the list was read. Deletion cannot be undone.
      const still = await admin
        .from("profiles")
        .select("id")
        .eq("id", account.id)
        .lt("deletion_requested_at", cutoff)
        .maybeSingle();
      if (still.error) {
        failed += 1;
        continue;
      }
      if (!still.data) {
        continue;
      }
      // Stored files are not rows: they are erased first, or they would outlive the account.
      if (!(await eraseDocuments(admin, account.id))) {
        failed += 1;
        continue;
      }
      const removed = await admin.auth.admin.deleteUser(account.id);
      if (removed.error) {
        failed += 1;
      } else {
        deleted += 1;
      }
    } catch {
      failed += 1;
    }
  }
  return counters(rows.data.length, deleted, failed);
}
