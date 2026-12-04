import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";

/** Everything printed on the invoice, already written in the reader's language. */
export type InvoicePdfInput = {
  title: string;
  /** "Number: 2026-0001", "Date: 3 dic 2026". */
  header: readonly string[];
  /** For a rectifying invoice: the invoice it corrects and the reason. Empty otherwise. */
  reference: readonly string[];
  issuerTitle: string;
  issuer: readonly string[];
  clientTitle: string;
  client: readonly string[];
  columns: readonly [string, string, string, string, string];
  rows: readonly { description: string; quantity: string; unitPrice: string; vat: string; amount: string }[];
  totals: readonly { label: string; value: string; strong?: boolean }[];
  notes: readonly string[];
};

const pageWidth = 595.28;
const pageHeight = 841.89;
const margin = 48;
// Midnight navy of the brand, #0B0B2B.
const navy = rgb(0.043, 0.043, 0.169);
const ink = rgb(0.2, 0.19, 0.3);
const muted = rgb(0.4, 0.37, 0.5);
const line = rgb(0.85, 0.83, 0.92);
// Brand purple of NEVIO, #6A3FF2: a bar at the top of every page, as the emails carry.
const brand = rgb(0.416, 0.247, 0.949);
const brandBarHeight = 4;

// Right edges of the four numeric columns. The description takes the rest.
const columnRight = [330, 420, 470, pageWidth - margin] as const;
const descriptionWidth = 220;

/**
 * The standard PDF fonts only hold Western European characters. Anything else
 * (an emoji, another alphabet) becomes "?" so that building the file never fails.
 */
function printable(font: PDFFont, text: string): string {
  const known = new Set(font.getCharacterSet());
  let out = "";
  for (const char of text.replace(/[   ]/g, " ").replace(/−/g, "-").replace(/[\r\n\t]+/g, " ")) {
    out += known.has(char.codePointAt(0) ?? 0) ? char : "?";
  }
  return out;
}

/** Breaks a text into lines no wider than `width`. A word longer than the line is cut. */
export function wrapText(text: string, width: number, measure: (value: string) => number): string[] {
  const lines: string[] = [];
  let current = "";
  for (const word of text.split(" ").filter((part) => part !== "")) {
    let rest = word;
    while (measure(rest) > width && rest.length > 1) {
      let cut = rest.length - 1;
      while (cut > 1 && measure(rest.slice(0, cut)) > width) {
        cut -= 1;
      }
      if (current !== "") {
        lines.push(current);
        current = "";
      }
      lines.push(rest.slice(0, cut));
      rest = rest.slice(cut);
    }
    const next = current === "" ? rest : `${current} ${rest}`;
    if (measure(next) > width && current !== "") {
      lines.push(current);
      current = rest;
    } else {
      current = next;
    }
  }
  if (current !== "") {
    lines.push(current);
  }
  return lines.length > 0 ? lines : [""];
}

/** The invoice as an A4 PDF. It lays out text only: every figure comes from the caller. */
export async function buildInvoicePdf(input: InvoicePdfInput): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(input.title);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const brandBar = (target: PDFPage) => {
    target.drawRectangle({ x: 0, y: pageHeight - brandBarHeight, width: pageWidth, height: brandBarHeight, color: brand });
  };
  let page: PDFPage = pdf.addPage([pageWidth, pageHeight]);
  brandBar(page);
  let y = pageHeight - margin;

  const draw = (text: string, x: number, size: number, font: PDFFont, color = ink) => {
    page.drawText(printable(font, text), { x, y, size, font, color });
  };
  const drawRight = (text: string, right: number, size: number, font: PDFFont, color = ink) => {
    const safe = printable(font, text);
    page.drawText(safe, { x: right - font.widthOfTextAtSize(safe, size), y, size, font, color });
  };
  const rule = (color = line, thickness = 0.75) => {
    page.drawLine({ start: { x: margin, y }, end: { x: pageWidth - margin, y }, thickness, color });
  };
  const tableHeader = () => {
    draw(input.columns[0], margin, 8, bold, muted);
    input.columns.slice(1).forEach((label, index) => drawRight(label, columnRight[index] ?? pageWidth - margin, 8, bold, muted));
    y -= 6;
    rule(navy, 1.2);
    y -= 14;
  };
  /** Starts a new page when fewer than `needed` points are left. */
  const room = (needed: number, repeatHeader = false) => {
    if (y - needed >= margin) {
      return;
    }
    page = pdf.addPage([pageWidth, pageHeight]);
    brandBar(page);
    y = pageHeight - margin;
    if (repeatHeader) {
      tableHeader();
    }
  };

  draw(input.title, margin, 22, bold, navy);
  input.header.forEach((text, index) => {
    y += index === 0 ? 8 : -14;
    drawRight(text, pageWidth - margin, 10, index === 0 ? bold : regular, navy);
  });
  y -= 22;
  rule();
  y -= 18;

  for (const text of input.reference) {
    for (const part of wrapText(printable(regular, text), pageWidth - margin * 2, (value) => regular.widthOfTextAtSize(value, 10))) {
      draw(part, margin, 10, regular);
      y -= 14;
    }
  }
  if (input.reference.length > 0) {
    y -= 4;
    rule();
    y -= 18;
  }

  const half = (pageWidth - margin * 2) / 2;
  const partyTop = y;
  let lowest = y;
  for (const [title, lines, x] of [
    [input.issuerTitle, input.issuer, margin],
    [input.clientTitle, input.client, margin + half],
  ] as const) {
    y = partyTop;
    draw(title.toUpperCase(), x, 8, bold, muted);
    y -= 15;
    lines.forEach((text, index) => {
      const font = index === 0 ? bold : regular;
      const size = index === 0 ? 11 : 10;
      for (const part of wrapText(printable(font, text), half - 16, (value) => font.widthOfTextAtSize(value, size))) {
        draw(part, x, size, font, index === 0 ? navy : ink);
        y -= 14;
      }
    });
    lowest = Math.min(lowest, y);
  }
  y = lowest - 18;

  tableHeader();
  for (const row of input.rows) {
    const parts = wrapText(printable(regular, row.description), descriptionWidth, (value) => regular.widthOfTextAtSize(value, 10));
    room(parts.length * 13 + 10, true);
    drawRight(row.quantity, columnRight[0], 10, regular);
    drawRight(row.unitPrice, columnRight[1], 10, regular);
    drawRight(row.vat, columnRight[2], 10, regular);
    drawRight(row.amount, columnRight[3], 10, regular);
    for (const part of parts) {
      draw(part, margin, 10, regular);
      y -= 13;
    }
    y += 7;
    rule();
    y -= 14;
  }

  room(input.totals.length * 16 + 24);
  y -= 6;
  const totalsLeft = pageWidth - margin - 240;
  for (const total of input.totals) {
    if (total.strong) {
      page.drawLine({ start: { x: totalsLeft, y: y + 12 }, end: { x: pageWidth - margin, y: y + 12 }, thickness: 1.2, color: navy });
    }
    const font = total.strong ? bold : regular;
    const size = total.strong ? 12 : 10;
    draw(total.label, totalsLeft, size, font, total.strong ? navy : ink);
    drawRight(total.value, pageWidth - margin, size, font, total.strong ? navy : ink);
    y -= total.strong ? 20 : 16;
  }

  y -= 12;
  for (const note of input.notes) {
    const parts = wrapText(printable(regular, note), pageWidth - margin * 2, (value) => regular.widthOfTextAtSize(value, 9));
    room(parts.length * 12 + 8);
    for (const part of parts) {
      draw(part, margin, 9, regular, muted);
      y -= 12;
    }
    y -= 6;
  }

  return pdf.save();
}
