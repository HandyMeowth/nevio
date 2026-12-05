/** The public address of NEVIO. The owner keeps this domain (docs/DECISIONS.md, D22). */
export const siteUrl = "https://nevio.stackedge.ai";

/**
 * The only pages search engines may index: the landing, the free calculators, the prices, the rules, the guides and the articles.
 * Everything else, the app and the account pages included, stays out (D14).
 */
export const indexedPaths = ["/", "/demo", "/demo/actividad", "/demo/movimientos", "/demo/facturas", "/demo/impuestos", "/demo/seguridad-social", "/demo/jubilacion", "/demo/calendario", "/demo/justificantes", "/demo/nevio-ai", "/demo/ajustes", "/calculadoras", "/calculadoras/cuota-autonomos", "/calculadoras/modelo-130", "/calculadoras/modelo-303", "/calculadoras/cuanto-apartar", "/precios", "/reglas", "/ayuda", "/guias", "/guias/pluriactividad-autonomo-y-asalariado", "/guias/cuota-reducida-nuevos-autonomos", "/guias/declaracion-renta-autonomos-obligacion", "/guias/plazos-modelo-130-303-2026", "/guias/iva-deducible-autonomos-limites", "/guias/retencion-irpf-facturas-autonomos", "/guias/tipos-de-iva-2026", "/guias/autonomo-in-spain-as-a-foreigner", "/guias/moving-to-spain-from-france-as-autonomo", "/guias/how-to-register-as-autonomo-in-spain", "/guias/modelo-390-annual-vat-summary", "/guias/deductible-expenses-autonomo-spain-2026", "/guias/verifactu-delayed-to-october-2028", "/guias/moving-to-spain-from-germany-as-autonomo", "/guias/moving-to-spain-from-italy-as-autonomo", "/guias/who-must-file-modelo-130", "/guias/invoicing-eu-clients-from-spain", "/guias/retirement-for-autonomos-in-spain"] as const;
