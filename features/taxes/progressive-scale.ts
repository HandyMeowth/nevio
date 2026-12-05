/**
 * One band of a progressive scale, as the AEAT publishes it: the base where the band starts,
 * the quota already owed at that point, and the rate that applies to what is above it.
 * Amounts are in cents; `percent` carries two decimals (950 means 9,50 %).
 */
export type ScaleBand = {
  fromMinor: number;
  /** Quota owed on the bands below this one. The AEAT prints it, so it is checked, not derived. */
  quotaAtStartMinor: number;
  /** Hundredths of a percent: 950 = 9,50 %. */
  percentHundredths: number;
};

export type ProgressiveScale = readonly ScaleBand[];

/**
 * The quota a progressive scale charges on a base, rounded to the cent half up.
 * A negative base owes nothing: the scale never gives money back.
 */
export function scaleQuotaMinor(scale: ProgressiveScale, baseMinor: number): number {
  if (!Number.isSafeInteger(baseMinor) || baseMinor <= 0 || scale.length === 0) {
    return 0;
  }
  let band = scale[0];
  for (const candidate of scale) {
    if (baseMinor > candidate.fromMinor) {
      band = candidate;
    }
  }
  if (!band) {
    return 0;
  }
  const above = baseMinor - band.fromMinor;
  // Half up on the cent, with the same arithmetic the invoice amounts use.
  const onTop = Math.floor((above * band.percentHundredths * 2 + 10_000) / 20_000);
  return band.quotaAtStartMinor + onTop;
}

/**
 * True when every band starts above the one before it and its printed quota follows the rates.
 * `toleranceMinor` allows for an official scale whose printed quota is a cent or two off its own
 * arithmetic, which happens: the published figure is what the AEAT applies, so it is kept as is.
 */
export function scaleIsConsistent(scale: ProgressiveScale, toleranceMinor = 0): boolean {
  for (let index = 1; index < scale.length; index += 1) {
    const previous = scale[index - 1];
    const band = scale[index];
    if (!previous || !band || band.fromMinor <= previous.fromMinor) {
      return false;
    }
    if (Math.abs(scaleQuotaMinor(scale, band.fromMinor) - band.quotaAtStartMinor) > toleranceMinor) {
      return false;
    }
  }
  return true;
}
