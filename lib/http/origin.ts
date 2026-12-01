import "server-only";

import { headers } from "next/headers";

export async function requestOrigin(): Promise<string> {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host") ?? "";
  const proto = headerList.get("x-forwarded-proto") ?? "http";
  if (!/^[a-zA-Z0-9.-]+(?::\d+)?$/.test(host) || (proto !== "http" && proto !== "https")) {
    throw new Error("The request origin is not usable.");
  }
  return `${proto}://${host}`;
}
