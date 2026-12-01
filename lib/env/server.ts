import "server-only";

import { readServiceRoleKey, type EnvSource } from "@/lib/env/parse";

export function getServiceRoleKey(env: EnvSource = process.env): string {
  return readServiceRoleKey(env);
}
