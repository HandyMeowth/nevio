/**
 * Round (minor * percent / 100) to the cent, half up. `minor` is a non-negative integer of cents.
 * Shared by the quarterly Modelo 130 and the yearly estimate so both round a percentage the same
 * way: a figure the user checks against one must match the other to the cent.
 */
export function percentOfMinor(minor: number, percent: number): number | null {
  if (!Number.isSafeInteger(minor) || minor < 0 || !Number.isSafeInteger(percent) || percent < 0 || percent > 100) {
    return null;
  }
  const product = minor * percent;
  if (!Number.isSafeInteger(product)) {
    return null;
  }
  const quotient = Math.trunc(product / 100);
  const remainder = product % 100;
  return remainder >= 50 ? quotient + 1 : quotient;
}
