/** The longest side of a receipt photo once shrunk: still sharp enough to read, far under 4 MB. */
export const photoLongestSide = 2000;

/** JPEG qualities tried in turn until the photo fits. */
export const photoQualities = [0.82, 0.7, 0.55] as const;

/** The size to draw the photo at, never larger than it was. */
export function fitWithin(width: number, height: number, longest: number = photoLongestSide): { width: number; height: number } {
  if (width <= 0 || height <= 0) {
    return { width: 0, height: 0 };
  }
  const scale = Math.min(1, longest / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** A file name for the photo, from the day it was taken: "ticket-2026-12-08.jpg". */
export function photoFileName(today: string): string {
  return `ticket-${today}.jpg`;
}

export type ShareError = "no-file" | "too-large" | "type" | "save";

export function isShareError(value: string): value is ShareError {
  return value === "no-file" || value === "too-large" || value === "type" || value === "save";
}
