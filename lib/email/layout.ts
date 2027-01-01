import { legalOwner } from "@/lib/legal/owner";
import { siteUrl, instagramUrl } from "@/lib/site";

const purple = "#6A3FF2";
const navy = "#0B0B2B";
const paper = "#F4F1FE";
const soft = "#EEE8FF";
const line = "#E7E5EF";
const muted = "#655F80";
const green = "#16A34A";
// Single quotes only: the stack sits inside style="…" attributes, where a double quote would end them.
export const emailFont = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const font = emailFont;

export type EmailAction = { label: string; url: string };

/** What sits above the text: a short label in the header and an optional title. */
export type EmailOptions = {
  eyebrow?: string;
  title?: string;
  /** Language of the small lines NEVIO adds itself. */
  locale?: "es" | "en";
  /** Footer Instagram link. Defaults to the NEVIO account. */
  instagramUrl?: string;
};

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Turns the http(s) links of an already escaped line into anchors. */
function linkify(line: string): string {
  return line.replace(/https?:\/\/[^\s<]+/g, (url) => `<a href="${url}" style="color:${purple};font-weight:600;word-break:break-all">${url}</a>`);
}

function paragraph(block: string, style: string): string {
  return `<p style="font-family:${font};${style}">${linkify(escapeHtml(block)).replace(/\n/g, "<br>")}</p>`;
}

/**
 * A button that holds in every client: the colour sits on the cell and on the link, and the
 * label in a span, so Gmail and Outlook do not repaint it as a blue underlined link.
 */
function button(action: EmailAction): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0 8px"><tr>
<td align="center" bgcolor="${green}" style="background:${green};border-radius:12px">
<a href="${action.url}" style="display:inline-block;padding:14px 26px;font-family:${font};font-size:15px;font-weight:700;line-height:20px;color:#FFFFFF;text-decoration:none;border-radius:12px;background:${green}"><span style="color:#FFFFFF;text-decoration:none">${escapeHtml(action.label)}</span></a>
</td></tr></table>`;
}

/** Colours of the frame, for the pieces some emails build themselves. */
export const emailColors = { purple, navy, paper, soft, line, muted, green } as const;

export function escapeEmailHtml(value: string): string {
  return escapeHtml(value);
}

/**
 * The plain text of an email, in the NEVIO art direction: a navy header with the mascot, the
 * words on a white card, the action as a green button with the raw link only as a small fallback.
 * The text stays the message: a client that blocks HTML or images sees the same words.
 * The last block is set apart as a closing note.
 */
export function emailHtml(text: string, action?: EmailAction, options: EmailOptions = {}): string {
  const blocks = text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);
  const closing = blocks.length > 1 ? blocks[blocks.length - 1] : null;
  const body = closing ? blocks.slice(0, -1) : blocks;
  const inner = body.map((block) => paragraph(block, `margin:0 0 16px;font-size:15px;line-height:24px;color:${navy}`)).join("");
  return emailFrame(inner, { ...options, action, closing: closing ? paragraph(closing, `margin:0;font-size:13px;line-height:20px;color:${navy}`) : null });
}

/**
 * The NEVIO frame around any email body given as HTML: navy header with the mark, the mascot and
 * an optional label and title; the action as a green button with the raw link as a small fallback;
 * an optional closing note on lavender; the footer.
 */
export function emailFrame(innerHtml: string, options: EmailOptions & { action?: EmailAction; closing?: string | null } = {}): string {
  const en = options.locale === "en";
  const fallback = en ? "If the button does not work, open this link:" : "Si el botón no funciona, abre este enlace:";
  const action = options.action;
  const footerInstagram = options.instagramUrl ?? instagramUrl;
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"></head>
<body style="margin:0;padding:0;background:${paper};font-family:${font}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${paper};padding:28px 12px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border:1px solid ${line};border-radius:22px;border-collapse:separate;overflow:hidden">
<tr><td bgcolor="${navy}" style="background:${navy};padding:22px 28px 0;border-radius:22px 22px 0 0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td valign="top" style="padding-bottom:22px">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="padding-right:10px;line-height:0"><img src="${siteUrl}/brand/favicon/apple-touch-icon.png" width="32" height="32" alt="" style="display:block;width:32px;height:32px;border:0;border-radius:9px"></td>
<td style="font-family:${font};font-size:21px;font-weight:700;color:#FFFFFF;letter-spacing:-0.6px">nevio</td>
</tr></table>
${options.eyebrow ? `<p style="margin:16px 0 0;font-family:${font};font-size:12px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#B9A8FF">${escapeHtml(options.eyebrow)}</p>` : ""}
${options.title ? `<p style="margin:6px 0 0;font-family:${font};font-size:24px;line-height:30px;font-weight:700;letter-spacing:-0.4px;color:#FFFFFF">${escapeHtml(options.title)}</p>` : ""}
</td>
<td valign="bottom" align="right" width="88" style="line-height:0"><img src="${siteUrl}/brand/mascot/nevio-beaver-email.png" width="66" height="100" alt="" style="display:block;width:66px;height:100px;border:0"></td>
</tr></table>
</td></tr>
<tr><td style="padding:28px 28px 4px">${innerHtml}</td></tr>
${
  action
    ? `<tr><td style="padding:0 28px 8px">${button(action)}
<p style="margin:10px 0 18px;font-family:${font};font-size:12px;line-height:18px;color:${muted}">${fallback}<br><a href="${action.url}" style="color:${muted};word-break:break-all">${escapeHtml(action.url)}</a></p></td></tr>`
    : ""
}
<tr><td style="padding:0 28px 26px">
${options.closing ? `<div style="background:${soft};border-radius:12px;padding:14px 16px;margin:4px 0 20px">${options.closing}</div>` : ""}
<p style="margin:0;padding-top:16px;border-top:1px solid ${line};font-family:${font};font-size:12px;line-height:18px;color:${muted}">
NEVIO · A Stackedge product · <a href="${siteUrl}" style="color:${muted}">${siteUrl.replace("https://", "")}</a> · <a href="${escapeHtml(footerInstagram)}" style="color:${muted}">Instagram</a><br>${escapeHtml(legalOwner.email)}
</p>
</td></tr>
</table>
</td></tr>
</table>
</body></html>`;
}
