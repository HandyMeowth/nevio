import { describe, expect, it } from "vitest";
import { normalizeSearch, searchGuides, type GuideSearchItem } from "@/components/marketing/GuideSearch";

const item = (slug: string, title: string, description = "", extra = ""): GuideSearchItem => ({ slug, title, description, group: "Guías", groupKey: "guides", extra });
const items = [
  item("a", "Cuota reducida para nuevos autónomos", "La tarifa plana"),
  item("b", "Declaración de la Renta", "Quién está obligado", "Modelo 100"),
  item("c", "Beckham Law for autónomos", "Special regime", "Modelo 149"),
];

describe("searchGuides", () => {
  it("ignores accents and case", () => {
    expect(normalizeSearch("  Declaración  RENTA ")).toBe("declaracion renta");
    expect(searchGuides(items, "declaracion").map((i) => i.slug)).toEqual(["b"]);
  });

  it("needs every word and searches the hidden headings", () => {
    expect(searchGuides(items, "modelo 149").map((i) => i.slug)).toEqual(["c"]);
    expect(searchGuides(items, "renta beckham")).toEqual([]);
  });

  it("matches the English word of a Spanish query", () => {
    const list = [item("v", "Modelo 303: the quarterly VAT return")];
    expect(searchGuides(list, "iva").map((i) => i.slug)).toEqual(["v"]);
  });

  it("puts title hits first and returns everything for an empty query", () => {
    const list = [item("x", "Gastos", "", "autónomos"), item("y", "Autónomos y gastos")];
    expect(searchGuides(list, "autonomos").map((i) => i.slug)).toEqual(["y", "x"]);
    expect(searchGuides(items, "  ")).toHaveLength(3);
  });
});
