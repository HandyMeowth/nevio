import { legalOwner } from "@/lib/legal/owner";
import { siteUrl } from "@/lib/site";

const purple = "#6A3FF2";
const navy = "#0B0B2B";
const paper = "#F8F6FE";
const line = "#E7E5EF";
const muted = "#655F80";
const font = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

export type EmailAction = { label: string; url: string };

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Turns the http(s) links of an already escaped line into anchors. */
function linkify(line: string): string {
  return line.replace(/https?:\/\/[^\s<]+/g, (url) => `<a href="${url}" style="color:${purple};font-weight:600">${url}</a>`);
}

function paragraph(block: string, style: string): string {
  return `<p style="font-family:${font};${style}">${linkify(escapeHtml(block)).replace(/\n/g, "<br>")}</p>`;
}

function button(action: EmailAction): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:2px 0 18px"><tr>
<td style="background:${purple};border-radius:10px">
<a href="${action.url}" style="display:inline-block;padding:12px 22px;font-family:${font};font-size:15px;font-weight:600;color:#FFFFFF;text-decoration:none">${escapeHtml(action.label)}</a>
</td></tr></table>`;
}

/**
 * The plain text of an email, laid out in the brand's colours. The text stays the message:
 * this only adds the frame, so a reader whose client blocks HTML or images sees the same words.
 * The last block is set apart as a closing note, and the action becomes a button.
 */
export function emailHtml(text: string, action?: EmailAction): string {
  const blocks = text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);
  const closing = blocks.length > 1 ? blocks[blocks.length - 1] : null;
  const body = closing ? blocks.slice(0, -1) : blocks;

  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:${paper};font-family:${font}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${paper};padding:28px 12px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border:1px solid ${line};border-radius:18px">
<tr><td style="background:${purple};height:4px;line-height:4px;font-size:0;border-radius:18px 18px 0 0">&nbsp;</td></tr>
<tr><td style="padding:24px 28px 12px">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="padding-right:10px;line-height:0">
<img src="${siteUrl}/brand/favicon/apple-touch-icon.png" width="30" height="30" alt="" style="display:block;width:30px;height:30px;border:0;border-radius:8px">
</td>
<td style="font-family:${font};font-size:20px;font-weight:600;color:${navy};letter-spacing:-0.6px">nevio</td>
</tr></table>
</td></tr>
<tr><td style="padding:0 28px">${body.map((block) => paragraph(block, `margin:0 0 16px;font-size:15px;line-height:24px;color:${navy}`)).join("")}</td></tr>
${action ? `<tr><td style="padding:0 28px">${button(action)}</td></tr>` : ""}
<tr><td style="padding:0 28px 26px">
${closing ? paragraph(closing, `margin:0 0 18px;font-size:13px;line-height:20px;color:${muted}`) : ""}
<p style="margin:0;padding-top:16px;border-top:1px solid ${line};font-family:${font};font-size:12px;line-height:18px;color:${muted}">
NEVIO · A Stackedge product · <a href="${siteUrl}" style="color:${muted}">${siteUrl.replace("https://", "")}</a><br>${escapeHtml(legalOwner.email)}
</p>
</td></tr>
</table>
</td></tr>
</table>
</body></html>`;
}
