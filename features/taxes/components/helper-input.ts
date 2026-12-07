/** "1.234,56", "60.000" or "1234.56" to cents; blank is zero. A minus sign is kept when allowed. */
export function toMinor(value: string, allowNegative = false): number {
  const clean = value.trim().replace(/\s/g, "");
  if (!clean) return 0;
  const negative = allowNegative && clean.startsWith("-");
  const digits = clean.replace(/^-/, "");
  const normalised = digits.includes(",") || /^\d{1,3}(\.\d{3})+$/.test(digits) ? digits.replace(/\./g, "").replace(",", ".") : digits;
  const number = Number(normalised);
  if (!Number.isFinite(number) || number < 0) return 0;
  return Math.round(number * 100) * (negative ? -1 : 1);
}

/** Cents as the form writes them: "1.234,56", with a minus sign for a negative amount. */
export function asInput(minor: number): string {
  const sign = minor < 0 ? "-" : "";
  const value = Math.abs(minor);
  const cents = String(value % 100).padStart(2, "0");
  return `${sign}${String(Math.trunc(value / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")},${cents}`;
}

export function setField(id: string, minor: number) {
  const input = document.getElementById(id) as HTMLInputElement | null;
  if (input) {
    input.value = asInput(minor);
    input.focus();
  }
}

export const helperButton = "rounded-control bg-[#16a34a] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#15803d]";
export const helperInput = "mt-1 w-full rounded-control border border-line bg-surface px-3 py-2 text-sm";
