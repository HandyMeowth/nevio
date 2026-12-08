/**
 * The figures typed in the public Renta calculator, kept in this browser only so the account
 * opened right after can reuse them. Nothing is sent to NEVIO until the person saves the form.
 */
export const rentaHandoffKey = "nevio.renta-calculadora";

export type RentaHandoff = { grossMinor: number; socialMinor: number; withheldMinor: number; savedAt: string };

/** Kept for a month: older figures are not offered again. */
const maxAgeMs = 30 * 24 * 60 * 60 * 1000;

export function parseHandoff(raw: string | null, now: number): RentaHandoff | null {
  if (!raw) {
    return null;
  }
  try {
    const value = JSON.parse(raw) as Partial<RentaHandoff>;
    const ok =
      Number.isSafeInteger(value.grossMinor) &&
      (value.grossMinor ?? 0) > 0 &&
      Number.isSafeInteger(value.socialMinor) &&
      Number.isSafeInteger(value.withheldMinor) &&
      typeof value.savedAt === "string" &&
      now - Date.parse(value.savedAt) < maxAgeMs;
    return ok ? (value as RentaHandoff) : null;
  } catch {
    return null;
  }
}

export function readHandoff(): RentaHandoff | null {
  try {
    return parseHandoff(window.localStorage.getItem(rentaHandoffKey), Date.now());
  } catch {
    return null;
  }
}

export function writeHandoff(value: Omit<RentaHandoff, "savedAt">) {
  try {
    window.localStorage.setItem(rentaHandoffKey, JSON.stringify({ ...value, savedAt: new Date().toISOString() }));
  } catch {
    // Private mode or storage refused: the account simply starts empty.
  }
}

export function clearHandoff() {
  try {
    window.localStorage.removeItem(rentaHandoffKey);
  } catch {
    // Nothing to clear.
  }
}
