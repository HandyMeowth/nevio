import { describe, expect, it } from "vitest";
import { emailHtml } from "@/lib/email/layout";

describe("emailHtml", () => {
  it("keeps every word, with the last block set apart as a closing note", () => {
    const html = emailHtml("Hola:\n\nTu factura va adjunta.\n\nEste correo es automático.");
    expect(html).toContain("Hola:");
    expect(html).toContain("Tu factura va adjunta.");
    expect(html).toContain("Este correo es automático.");
    expect(html.match(/margin:0 0 16px/g)).toHaveLength(2);
    expect(html).toContain("margin:0 0 18px;font-size:13px");
  });

  it("carries the brand: the mark, the name and the purple", () => {
    const html = emailHtml("Hola:");
    expect(html).toContain("/brand/favicon/apple-touch-icon.png");
    expect(html).toContain(">nevio<");
    expect(html).toContain("#6A3FF2");
    // The mark is decorative: a client that blocks it still reads the name.
    expect(html).toContain('alt=""');
  });

  it("makes the action a button, and leaves it out when there is none", () => {
    const withAction = emailHtml("Hola:", { label: "Ver mis cifras", url: "https://nevio.stackedge.ai/taxes" });
    expect(withAction).toContain(">Ver mis cifras<");
    expect(withAction).toContain('href="https://nevio.stackedge.ai/taxes"');
    expect(emailHtml("Hola:")).not.toContain("padding:12px 22px");
  });

  it("escapes what a client could have typed, and links what the text holds", () => {
    const html = emailHtml('Factura de <b>Ana & Co</b> "2026"\n\nhttps://nevio.stackedge.ai/x');
    expect(html).toContain("&lt;b&gt;Ana &amp; Co&lt;/b&gt;");
    expect(html).not.toContain("<b>Ana");
    expect(html).toContain('<a href="https://nevio.stackedge.ai/x"');
  });

  it("names a system typeface, because mail clients load no web font", () => {
    const html = emailHtml("Hola:", { label: "Ver", url: "https://nevio.stackedge.ai" });
    expect(html).not.toMatch(/font-family:\s*(serif|Georgia|Times)/i);
    expect(html.match(/font-family:-apple-system/g)?.length ?? 0).toBeGreaterThan(2);
  });

  it("turns a single line break into a break inside the paragraph", () => {
    expect(emailHtml("Una línea\notra línea")).toContain("Una línea<br>otra línea");
  });
});
