import { describe, expect, it } from "vitest";
import { emailHtml } from "@/lib/email/layout";

describe("emailHtml", () => {
  it("keeps the words, one paragraph per block, and links the addresses", () => {
    const html = emailHtml("Hola:\n\nTu factura va adjunta.\n\nhttps://nevio.stackedge.ai/invoices");
    expect(html.match(/<p style="margin:0 0 16px/g)).toHaveLength(3);
    expect(html).toContain("Tu factura va adjunta.");
    expect(html).toContain('<a href="https://nevio.stackedge.ai/invoices"');
    expect(html).toContain("#6A3FF2");
  });

  it("escapes what a client could have typed", () => {
    const html = emailHtml('Factura de <b>Ana & Co</b> "2026"');
    expect(html).toContain("&lt;b&gt;Ana &amp; Co&lt;/b&gt;");
    expect(html).not.toContain("<b>Ana");
  });

  it("turns a single line break into a break inside the paragraph", () => {
    expect(emailHtml("Una línea\notra línea")).toContain("Una línea<br>otra línea");
  });
});
