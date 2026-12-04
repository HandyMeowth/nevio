import "server-only";

import { headers } from "next/headers";
import { siteUrl } from "@/lib/site";

export async function requestOrigin(): Promise<string> {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host") ?? "";
  const proto = headerList.get("x-forwarded-proto") ?? "http";
  if (!/^[a-zA-Z0-9.-]+(?::\d+)?$/.test(host) || (proto !== "http" && proto !== "https")) {
    throw new Error("The request origin is not usable.");
  }
  return `${proto}://${host}`;
}

/**
 * Where an authentication email should send the reader back to. In production a localhost
 * origin would print a link nobody can open, so the public site is used instead. Supabase
 * only honours this when its email template carries {{ .ConfirmationURL }}; the sign-up
 * template uses {{ .SiteURL }}, which the project's own setting decides.
 */
export async function authRedirectOrigin(): Promise<string> {
  const origin = await requestOrigin();
  const hostname = new URL(origin).hostname;
  if (process.env.NODE_ENV === "production" && (hostname === "localhost" || hostname === "127.0.0.1")) {
    return siteUrl;
  }
  return origin;
}
