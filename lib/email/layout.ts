import { legalOwner } from "@/lib/legal/owner";
import { siteUrl } from "@/lib/site";

const purple = "#6A3FF2";
const navy = "#0B0B2B";
const paper = "#F8F6FE";
const line = "#E7E5EF";
const muted = "#655F80";

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Turns the http(s) links of an already escaped line into anchors. */
function linkify(line: string): string {
  return line.replace(/https?:\/\/[^\s<]+/g, (url) => `<a href="${url}" style="color:${purple};font-weight:600">${url}</a>`);
}

/**
 * The plain text of an email, laid out in the brand's colours. The text stays the message:
 * this only adds the frame, so a reader without HTML sees the same words.
 */
export function emailHtml(text: string): string {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => `<p style="margin:0 0 16px;font-size:15px;line-height:24px;color:${navy}">${linkify(escapeHtml(block)).replace(/\n/g, "<br>")}</p>`)
    .join("");

  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:${paper}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${paper};padding:24px 12px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border:1px solid ${line};border-radius:16px">
<tr><td style="padding:24px 24px 8px">
<span style="display:inline-block;width:12px;height:12px;background:${purple};border-radius:4px;vertical-align:middle"></span>
<span style="font-size:20px;font-weight:700;color:${navy};vertical-align:middle;padding-left:8px;letter-spacing:-0.5px">nevio</span>
</td></tr>
<tr><td style="padding:8px 24px 24px">${paragraphs}</td></tr>
<tr><td style="padding:0 24px 24px">
<p style="margin:0;padding-top:16px;border-top:1px solid ${line};font-size:12px;line-height:18px;color:${muted}">
NEVIO · A Stackedge product · <a href="${siteUrl}" style="color:${muted}">${siteUrl.replace("https://", "")}</a><br>${escapeHtml(legalOwner.email)}
</p>
</td></tr>
</table>
</td></tr>
</table>
</body></html>`;
}
