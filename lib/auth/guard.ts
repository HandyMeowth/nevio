import "server-only";

import { redirect } from "next/navigation";
import type { AccountSnapshot } from "@/features/profile/account";
import { ProfileStoreError, readAccountSnapshot } from "@/features/profile/services/store";
import { readSupabasePublicConfig } from "@/lib/env/parse";
import { signInPath } from "@/lib/auth/paths";
import { getSessionContext, type SessionContext } from "@/lib/auth/session";

export async function requireSession(nextPath: string): Promise<SessionContext> {
  const context = await getSessionContext();
  if (!context) {
    redirect(signInPath(nextPath, readSupabasePublicConfig(process.env) ? undefined : "unconfigured"));
  }
  return context;
}

export async function loadSnapshot(context: SessionContext): Promise<AccountSnapshot | null | ProfileStoreError> {
  try {
    return await readAccountSnapshot(context.supabase, context.user.id);
  } catch (error) {
    if (error instanceof ProfileStoreError) {
      return error;
    }
    throw error;
  }
}

export function isStoreError(value: AccountSnapshot | null | ProfileStoreError): value is ProfileStoreError {
  return value instanceof ProfileStoreError;
}
