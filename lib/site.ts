/** The public address of NEVIO. The owner keeps this domain (docs/DECISIONS.md, D22). */
export const siteUrl = "https://nevio.stackedge.ai";

/**
 * The only pages search engines may index: the landing and the free calculators.
 * Everything else, the app and the account pages included, stays out (D14).
 */
export const indexedPaths = ["/", "/calculadoras", "/calculadoras/cuota-autonomos", "/calculadoras/modelo-130", "/calculadoras/cuanto-apartar"] as const;
