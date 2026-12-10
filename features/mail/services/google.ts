import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { openToken, readTokenKey, sealToken } from "@/features/mail/crypto";
import type { MailAttachment } from "@/features/mail/match";
import { siteUrl } from "@/lib/site";

export type MailConfig = { clientId: string; clientSecret: string; key: Buffer; redirectUri: string };

/** Read access to Gmail, plus the address of the mailbox. Nothing can be sent, changed or deleted with it. */
export const gmailScopes = "https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/userinfo.email openid";

/** Null until the three settings exist: the feature then stays hidden everywhere. */
export function readMailConfig(env: Record<string, string | undefined> = process.env): MailConfig | null {
  const clientId = (env.GOOGLE_CLIENT_ID ?? "").trim();
  const clientSecret = (env.GOOGLE_CLIENT_SECRET ?? "").trim();
  const key = readTokenKey(env.MAIL_TOKEN_KEY);
  if (!clientId || !clientSecret || !key) return null;
  return { clientId, clientSecret, key, redirectUri: `${siteUrl}/api/mail/google/callback` };
}

export function consentUrl(config: MailConfig, state: string): string {
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", config.clientId);
  url.searchParams.set("redirect_uri", config.redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", gmailScopes);
  url.searchParams.set("access_type", "offline");
  url.searchParams.set("prompt", "consent");
  url.searchParams.set("state", state);
  return url.toString();
}

async function tokenRequest(config: MailConfig, params: Record<string, string>): Promise<{ accessToken: string; refreshToken: string | null; scope: string } | null> {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: config.clientId, client_secret: config.clientSecret, ...params }),
    cache: "no-store",
  });
  if (!response.ok) return null;
  const parsed = z.object({ access_token: z.string().min(1), refresh_token: z.string().optional(), scope: z.string().optional() }).safeParse(await response.json().catch(() => null));
  return parsed.success ? { accessToken: parsed.data.access_token, refreshToken: parsed.data.refresh_token ?? null, scope: parsed.data.scope ?? "" } : null;
}

async function api<T>(accessToken: string, path: string, schema: z.ZodType<T>): Promise<T | null> {
  const response = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/${path}`, { headers: { Authorization: `Bearer ${accessToken}` }, cache: "no-store" });
  if (!response.ok) return null;
  const parsed = schema.safeParse(await response.json().catch(() => null));
  return parsed.success ? parsed.data : null;
}

/** Exchanges the code Google sent back and keeps the sealed refresh token. False when anything is missing. */
export async function connectMailbox(supabase: SupabaseClient, userId: string, config: MailConfig, code: string): Promise<boolean> {
  const tokens = await tokenRequest(config, { code, grant_type: "authorization_code", redirect_uri: config.redirectUri });
  if (!tokens?.refreshToken || !tokens.scope.includes("gmail.readonly")) return false;
  const profile = await api(tokens.accessToken, "profile", z.object({ emailAddress: z.string().min(3) }));
  if (!profile) return false;
  const saved = await supabase
    .from("mail_connections")
    .upsert({ user_id: userId, provider: "google", email: profile.emailAddress, refresh_token_cipher: sealToken(tokens.refreshToken, config.key) }, { onConflict: "user_id" });
  return !saved.error;
}

/** The connected address, or null. Also null while the table does not exist. */
export async function readMailbox(supabase: SupabaseClient, userId: string): Promise<{ email: string } | null> {
  const result = await supabase.from("mail_connections").select("email").eq("user_id", userId).maybeSingle();
  const parsed = z.object({ email: z.string() }).safeParse(result.data);
  return result.error || !parsed.success ? null : { email: parsed.data.email };
}

async function accessToken(supabase: SupabaseClient, userId: string, config: MailConfig): Promise<string | null> {
  const result = await supabase.from("mail_connections").select("refresh_token_cipher").eq("user_id", userId).maybeSingle();
  const parsed = z.object({ refresh_token_cipher: z.string() }).safeParse(result.data);
  if (result.error || !parsed.success) return null;
  const refresh = openToken(parsed.data.refresh_token_cipher, config.key);
  if (!refresh) return null;
  return (await tokenRequest(config, { refresh_token: refresh, grant_type: "refresh_token" }))?.accessToken ?? null;
}

/** Withdraws NEVIO's access at Google, then forgets the mailbox. The row goes even if Google cannot be reached. */
export async function disconnectMailbox(supabase: SupabaseClient, userId: string, config: MailConfig | null): Promise<void> {
  if (config) {
    const result = await supabase.from("mail_connections").select("refresh_token_cipher").eq("user_id", userId).maybeSingle();
    const cipher = z.object({ refresh_token_cipher: z.string() }).safeParse(result.data);
    const refresh = cipher.success ? openToken(cipher.data.refresh_token_cipher, config.key) : null;
    if (refresh) {
      await fetch("https://oauth2.googleapis.com/revoke", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ token: refresh }), cache: "no-store" }).catch(() => null);
    }
  }
  await supabase.from("mail_connections").delete().eq("user_id", userId);
}

type Part = { filename?: string; mimeType?: string; body?: { attachmentId?: string; size?: number }; parts?: Part[] };
const part: z.ZodType<Part> = z.lazy(() =>
  z.object({ filename: z.string().optional(), mimeType: z.string().optional(), body: z.object({ attachmentId: z.string().optional(), size: z.number().optional() }).optional(), parts: z.array(part).optional() }),
);
const message = z.object({
  id: z.string(),
  internalDate: z.string(),
  payload: z.object({ headers: z.array(z.object({ name: z.string(), value: z.string() })).optional() }).passthrough(),
});

function pdfParts(root: Part): Part[] {
  const own = root.body?.attachmentId && (root.mimeType === "application/pdf" || (root.filename ?? "").toLowerCase().endsWith(".pdf")) ? [root] : [];
  return [...own, ...(root.parts ?? []).flatMap(pdfParts)];
}

export type MailSession = { token: string };

export async function openMailSession(supabase: SupabaseClient, userId: string, config: MailConfig): Promise<MailSession | null> {
  const token = await accessToken(supabase, userId, config);
  return token ? { token } : null;
}

/** The PDFs of the messages a search finds, newest first. At most `limit` messages are opened. */
export async function searchPdfs(session: MailSession, query: string, limit = 12): Promise<MailAttachment[]> {
  const list = await api(session.token, `messages?maxResults=${limit}&q=${encodeURIComponent(query)}`, z.object({ messages: z.array(z.object({ id: z.string() })).optional() }));
  const out: MailAttachment[] = [];
  for (const item of list?.messages ?? []) {
    const found = await api(session.token, `messages/${item.id}?format=full`, message);
    if (!found) continue;
    const header = (name: string) => found.payload.headers?.find((h) => h.name.toLowerCase() === name)?.value ?? "";
    const date = new Date(Number(found.internalDate)).toISOString().slice(0, 10);
    const root = part.safeParse(found.payload);
    for (const file of root.success ? pdfParts(root.data) : []) {
      out.push({ messageId: found.id, attachmentId: file.body?.attachmentId ?? "", fileName: file.filename || "factura.pdf", from: header("from").slice(0, 120), subject: header("subject").slice(0, 160), date, sizeBytes: file.body?.size ?? 0 });
    }
  }
  return out;
}

/** The bytes of one attachment. Null when Gmail does not return it. */
export async function downloadAttachment(session: MailSession, messageId: string, attachmentId: string): Promise<Uint8Array | null> {
  if (!/^[A-Za-z0-9_-]{6,64}$/.test(messageId) || !/^[A-Za-z0-9_-]{10,2000}$/.test(attachmentId)) return null;
  const found = await api(session.token, `messages/${messageId}/attachments/${attachmentId}`, z.object({ data: z.string() }));
  return found ? new Uint8Array(Buffer.from(found.data, "base64url")) : null;
}
