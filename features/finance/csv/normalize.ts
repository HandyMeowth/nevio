const maxDescriptionLength = 500;

export function normalizeDescription(value: string): string {
  const cleaned = value
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .trim()
    .replace(/\s+/gu, " ")
    .toLowerCase();
  return Array.from(cleaned).slice(0, maxDescriptionLength).join("");
}
