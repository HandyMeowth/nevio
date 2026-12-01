export const LANDING_LOCALE = "en" as const;

/**
 * The landing page stays English even when a saved preference exists.
 * Apply a stored locale only on inner routes.
 */
export function effectiveLocale(pathname: string, userLocale: string): string {
  return pathname === "/" ? LANDING_LOCALE : userLocale;
}
