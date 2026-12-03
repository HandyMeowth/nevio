/** The public address of NEVIO. The owner keeps this domain (docs/DECISIONS.md, D22). */
export const siteUrl = "https://nevio.stackedge.ai";

/**
 * The only pages search engines may index: the landing, the free calculators, the prices and the rules.
 * Everything else, the app and the account pages included, stays out (D14).
 */
export const indexedPaths = ["/", "/demo", "/calculadoras", "/calculadoras/cuota-autonomos", "/calculadoras/modelo-130", "/calculadoras/modelo-303", "/calculadoras/cuanto-apartar", "/precios", "/reglas", "/ayuda", "/guias", "/guias/pluriactividad-autonomo-y-asalariado", "/guias/cuota-reducida-nuevos-autonomos", "/guias/declaracion-renta-autonomos-obligacion"] as const;
