import type { UiLocale } from "@/lib/i18n/locale";

/** Text of the Taxes page. Plain data and small functions, so client components can import it. */
export type TaxesText = {
  page: {
    eyebrow: string;
    banner: string;
    notAvailable: string;
    intro: string;
    beforeTitle: string;
    beforeBody: string;
    seeDeadline: string;
    dueOn: (date: string) => string;
  };
  totals: {
    title: string;
    businessMovements: string;
    notReviewed: string;
    none: string;
    inflows: string;
    outflowsTitle: string;
    expenses: string;
    taxSocial: string;
    financing: string;
    uncategorized: string;
    refunds: string;
    note: string;
    withoutVatTitle: string;
    withDetails: string;
    withoutDetails: string;
    otherCurrency: string;
    receipts: string;
    vatCharged: string;
    withheld: string;
    payments: string;
    vatPaid: string;
    estimateNote: string;
  };
  m130: {
    amountHint: string;
    boxDetails: Record<string, string>;
    estimate: string;
    toPay: string;
    negativeReturn: string;
    box19: string;
    periodLine: (quarter: number, year: number, from: string, to: string, calculated: string, jurisdiction: string) => string;
    boxes: string;
    colBox: string;
    colWhat: string;
    colAmount: string;
    rules: string;
    version: string;
    legalPending: string;
    recheck: (date: string) => string;
    consulted: string;
    assumptions: string;
    missing: string;
    quarter: (quarter: number) => string;
    notFiled: string;
    filed: string;
    quarterBox07: (quarter: number) => string;
    quarterHint: string;
    priorHint: string;
    suggestionTitle: string;
    suggestionBody: (used: number) => string;
    suggestionLeftOut: (missing: number, otherLabel: number, otherCurrency: number) => string;
    suggestionNote: string;
    income: string;
    expenses: string;
    simplified: string;
    simplifiedHint: string;
    no: string;
    yes: string;
    withholdings: string;
    box07Legend: string;
    unused: string;
    unusedHint: string;
    priorYear: string;
    priorNoActivity: string;
    priorNet: string;
    priorYearNet: string;
    estimating: string;
    submit: string;
  };
  m303: {
    intro: string;
    quarterOf: string;
    quarter: (quarter: number) => string;
    credits: string;
    submit: string;
    estimateLine: (quarter: number, from: string, to: string) => string;
    meaning: Record<"to-pay" | "zero" | "carry-forward" | "refund-or-carry-forward", string>;
    counts: (used: number, missing: number, otherCurrency: number, noVat: string) => string;
    box: string;
    boxLabels: Record<string, string>;
    why: string;
    ruleLabel: string;
    assumptions: string;
    rules: string;
    version: string;
    consulted: string;
  };
  renta: {
    title: string;
    toPay: string;
    toRecover: string;
    net: string;
    base: string;
    allowance: string;
    stateQuota: string;
    communityQuota: string;
    savingsBaseLine: string;
    savingsQuotaLine: string;
    assumptions: string;
    instalments: string;
    setSituation: string;
    figures: string;
    instalmentsPaid: string;
    employmentNet: string;
    employmentNetHint: string;
    employmentWithholdings: string;
    savingsBase: string;
    savingsBaseHint: string;
    savingsWithholdings: string;
    saveFigures: string;
    savingFigures: string;
  };
};

export const taxesText: Record<UiLocale, TaxesText> = {
  en: {
    page: {
      eyebrow: "Taxes",
      banner: "The figures on this page are estimates and are not saved. NEVIO files nothing.",
      notAvailable: "This estimate is not available for your jurisdiction.",
      intro: "An estimate for the fourth quarter of 2026. Enter cumulative figures from 1 January to 31 December 2026. Nothing is saved.",
      beforeTitle: "Before you rely on this estimate",
      beforeBody:
        "This is an estimate from your own figures. NEVIO does not know which expenses are deductible. This is not tax advice. NEVIO files nothing. Check the result with your asesor.",
      seeDeadline: "See the filing deadline",
      dueOn: (date) => ` The fourth quarter of 2026 is due on ${date}.`,
    },
    totals: {
      title: "Business movements in 2026",
      businessMovements: "Business movements:",
      notReviewed: "Not reviewed in this period:",
      none: "No business movements in this period.",
      inflows: "Business inflows:",
      outflowsTitle: "Business outflows by category type",
      expenses: "Expenses",
      taxSocial: "Tax or social payments",
      financing: "Financing",
      uncategorized: "Uncategorized",
      refunds: "Refunds:",
      note: "These totals come from bank movements you marked as business. They include VAT and follow the bank dates. Modelo 130 is calculated without VAT. NEVIO does not fill in the form for you.",
      withoutVatTitle: "Without VAT, from the details you stated",
      withDetails: "Movements with VAT details:",
      withoutDetails: "Business movements without VAT details:",
      otherCurrency: "Business movements in another currency, not counted:",
      receipts: "Receipts without VAT",
      vatCharged: "VAT charged",
      withheld: "Income tax withheld by clients",
      payments: "Payments without VAT",
      vatPaid: "VAT paid",
      estimateNote:
        "This is an estimate. Each amount is split from the bank amount with the VAT and the withholding you stated on the Transactions page. A movement without those details counts for nothing here. NEVIO does not know whether the VAT you paid is deductible, and the bank date can differ from the invoice date.",
    },
    m130: {
      amountHint: "European 1.234,56 or English 1,234.56. Use 0,00 or 0.00 if there is nothing to report.",
      boxDetails: {
        "01": "Taxable gross income",
        "02": "Deductible expenses, including the flat item when the simplified modality applies",
        "03": "Box 01 minus box 02. This can be negative",
        "04": "20% of box 03 when box 03 is positive, otherwise zero",
        "05": "Positive box 07 amounts from quarters 1 to 3",
        "06": "Withholdings and payments on account since 1 January",
        "07": "Box 04 minus box 05 minus box 06. This can be negative",
        "11": "Farming section. Zero in this estimate",
        "12": "Box 07, or zero when box 07 is negative",
        "13": "Low-income reduction",
        "14": "Box 12 minus box 13. This can be negative",
        "15": "Unused negative results from earlier quarters, never more than box 14",
        "16": "Home-loan deduction. Zero in this estimate",
        "17": "Box 14 minus box 15 minus box 16. When box 14 is negative, this equals box 14",
        "18": "Complementary return. Zero in this estimate",
        "19": "Result of the return",
      },
      estimate: "Estimate",
      toPay: "Amount to pay.",
      negativeReturn: "Negative return.",
      box19: "Box 19.",
      periodLine: (quarter, year, from, to, calculated, jurisdiction) =>
        `Quarter ${quarter} ${year}, from figures cumulative ${from} – ${to}. Calculated ${calculated}. ${jurisdiction}. Nothing here is an official assessment.`,
      boxes: "Boxes",
      colBox: "Box",
      colWhat: "What it is",
      colAmount: "Amount",
      rules: "Rules",
      version: "Version",
      legalPending: "legal basis pending",
      recheck: (date) => `Re-check on ${date}.`,
      consulted: "Consulted",
      assumptions: "Assumptions",
      missing: "Missing information",
      quarter: (quarter) => `Quarter ${quarter}`,
      notFiled: "Not filed",
      filed: "Filed",
      quarterBox07: (quarter) => `Quarter ${quarter} box 07`,
      quarterHint: "A negative box 07 is allowed. It is not added to box 05. Ignored when this quarter was not filed.",
      priorHint: "A loss is allowed. With no activity in the previous year, it counts as zero and the 100 EUR reduction applies.",
      suggestionTitle: "Proposed from your invoices and your business movements",
      suggestionBody: (used) =>
        `The first three amounts below are filled in from ${used === 1 ? "1 entry" : `${used} entries`} of 2026: the invoices you issued, counted at their own date, and the business movements with VAT details — receipts labelled client receipt or other income, payments labelled as an expense or a social contribution, and the income tax that was withheld. All without VAT. You can change every amount.`,
      suggestionLeftOut: (missing, otherLabel, otherCurrency) =>
        `Left out: ${missing} without VAT details, ${otherLabel} with another bank label (salary, transfers, tax payments, refunds, loans, unlabeled), ${otherCurrency} in another currency.`,
      suggestionNote:
        "NEVIO does not know whether an expense is deductible. Remove from the expenses anything that is not, and check the dates: these are bank dates, not invoice dates.",
      income: "Taxable gross income",
      expenses: "Deductible expenses, excluding the flat item",
      simplified: "Simplified direct estimation",
      simplifiedHint: "The flat item is calculated only when you answer yes.",
      no: "No",
      yes: "Yes",
      withholdings: "Withholdings and payments on account",
      box07Legend: "Box 07 of quarters 1 to 3",
      unused: "Negative results from earlier quarters not yet deducted",
      unusedHint: "Enter this as zero or a positive amount. It is capped at box 14.",
      priorYear: "Previous year",
      priorNoActivity: "No activity in the previous year",
      priorNet: "Net activity income",
      priorYearNet: "Previous-year net activity income",
      estimating: "Estimating…",
      submit: "Estimate Modelo 130",
    },
    m303: {
      intro: "A VAT estimate for one quarter of 2026, from the invoices you issued in that quarter and from the business movements with the VAT details you stated. VAT falls due on the invoice date, so an invoice counts in the quarter it was issued, whatever day the client paid. Nothing is saved.",
      quarterOf: "Quarter of 2026",
      quarter: (quarter) => `Quarter ${quarter}`,
      credits: "Credits from earlier periods (box 110)",
      submit: "Estimate Modelo 303",
      estimateLine: (quarter, from, to) => `Estimate · Quarter ${quarter} of 2026 · ${from} – ${to}`,
      meaning: {
        "to-pay": "Estimated amount to pay",
        zero: "Estimated result, nothing to pay",
        "carry-forward": "Estimated negative result, carried forward to the next period",
        "refund-or-carry-forward": "Estimated negative result, a refund can be requested in the last period of the year or it is carried forward",
      },
      counts: (used, missing, otherCurrency, noVat) =>
        `Movements used: ${used}. Left out for missing VAT details: ${missing}. Left out for another currency: ${otherCurrency}. Receipts stated as no VAT, in no box: ${noVat}.`,
      box: "Box",
      why: "Why this figure",
      ruleLabel: "Rule",
      boxLabels: {
        "01": "Base at 4%",
        "03": "VAT charged at 4%",
        "04": "Base at 10%",
        "06": "VAT charged at 10%",
        "07": "Base at 21%",
        "09": "VAT charged at 21%",
        "27": "Total VAT charged",
        "28": "Base of current purchases",
        "29": "VAT paid on current purchases",
        "45": "Total VAT to deduct",
        "46": "General regime result (27 - 45)",
        "64": "Sum of results",
        "66": "Share for the State",
        "110": "Credits from earlier periods",
        "78": "Credits used in this period",
        "87": "Credits left for later periods",
        "69": "Result",
        "71": "Result of the return",
      },
      assumptions: "What this estimate assumes",
      rules: "Rules and sources",
      version: "version",
      consulted: "consulted",
    },
    renta: {
      title: "Renta 2026",
      toPay: "To pay",
      toRecover: "To recover",
      net: "Net income of the activity",
      base: "General taxable base",
      allowance: "Personal and family allowance",
      stateQuota: "State tax",
      communityQuota: "Community tax",
      savingsBaseLine: "Savings base",
      savingsQuotaLine: "Savings tax",
      assumptions: "What this estimate assumes",
      instalments: "Quarterly payments on account are counted as 0: the ones already paid are not included.",
      setSituation: "Set your tax situation",
      figures: "Enter your figures",
      instalmentsPaid: "Quarterly payments on account already paid in 2026",
      employmentNet: "Reduced net income from employment",
      employmentNetHint: "From the withholding certificate your employer gives you. Work it out just below.",
      employmentWithholdings: "Income tax withheld on your payslips",
      savingsBase: "Savings income (interest, dividends, gains)",
      savingsBaseHint: "Taxed on their own scale, from 19 % to 30 %, apart from your activity.",
      savingsWithholdings: "Income tax withheld on savings income",
      saveFigures: "Save the figures",
      savingFigures: "Saving…",
    },
  },
  es: {
    page: {
      eyebrow: "Impuestos",
      banner: "Las cifras de esta página son estimaciones y no se guardan. NEVIO no presenta nada.",
      notAvailable: "Esta estimación no está disponible para tu jurisdicción.",
      intro: "Una estimación del cuarto trimestre de 2026. Indica cifras acumuladas del 1 de enero al 31 de diciembre de 2026. No se guarda nada.",
      beforeTitle: "Antes de fiarte de esta estimación",
      beforeBody:
        "Es una estimación a partir de tus propias cifras. NEVIO no sabe qué gastos son deducibles. No es asesoramiento fiscal. NEVIO no presenta nada. Revisa el resultado con tu asesor.",
      seeDeadline: "Ver el plazo de presentación",
      dueOn: (date) => ` El cuarto trimestre de 2026 se presenta hasta el ${date}.`,
    },
    totals: {
      title: "Movimientos de actividad en 2026",
      businessMovements: "Movimientos de actividad:",
      notReviewed: "Sin revisar en este periodo:",
      none: "No hay movimientos de actividad en este periodo.",
      inflows: "Entradas de la actividad:",
      outflowsTitle: "Salidas de la actividad por tipo de categoría",
      expenses: "Gastos",
      taxSocial: "Pagos de impuestos o cotizaciones",
      financing: "Financiación",
      uncategorized: "Sin categoría",
      refunds: "Devoluciones:",
      note: "Estos totales salen de los movimientos bancarios que marcaste como actividad. Incluyen el IVA y siguen las fechas del banco. El Modelo 130 se calcula sin IVA. NEVIO no rellena el formulario por ti.",
      withoutVatTitle: "Sin IVA, según los datos que indicaste",
      withDetails: "Movimientos con datos de IVA:",
      withoutDetails: "Movimientos de actividad sin datos de IVA:",
      otherCurrency: "Movimientos de actividad en otra moneda, no contados:",
      receipts: "Cobros sin IVA",
      vatCharged: "IVA repercutido",
      withheld: "IRPF retenido por tus clientes",
      payments: "Pagos sin IVA",
      vatPaid: "IVA soportado",
      estimateNote:
        "Es una estimación. Cada importe se separa del importe bancario con el IVA y la retención que indicaste en la página Movimientos. Un movimiento sin esos datos no cuenta aquí. NEVIO no sabe si el IVA que pagaste es deducible, y la fecha del banco puede no coincidir con la de la factura.",
    },
    m130: {
      amountHint: "Formato europeo 1.234,56 o inglés 1,234.56. Pon 0,00 si no hay nada que declarar.",
      boxDetails: {
        "01": "Ingresos íntegros computables",
        "02": "Gastos deducibles, incluida la partida a tanto alzado en estimación directa simplificada",
        "03": "Casilla 01 menos casilla 02. Puede ser negativa",
        "04": "20 % de la casilla 03 si es positiva; si no, cero",
        "05": "Importes positivos de la casilla 07 de los trimestres 1 a 3",
        "06": "Retenciones e ingresos a cuenta desde el 1 de enero",
        "07": "Casilla 04 menos casilla 05 menos casilla 06. Puede ser negativa",
        "11": "Apartado de actividades agrícolas. Cero en esta estimación",
        "12": "Casilla 07, o cero si la casilla 07 es negativa",
        "13": "Reducción por rendimientos bajos",
        "14": "Casilla 12 menos casilla 13. Puede ser negativa",
        "15": "Resultados negativos de trimestres anteriores sin deducir, nunca más que la casilla 14",
        "16": "Deducción por préstamo de vivienda. Cero en esta estimación",
        "17": "Casilla 14 menos casilla 15 menos casilla 16. Si la casilla 14 es negativa, es igual a la casilla 14",
        "18": "Declaración complementaria. Cero en esta estimación",
        "19": "Resultado de la declaración",
      },
      estimate: "Estimación",
      toPay: "Importe a ingresar.",
      negativeReturn: "Declaración negativa.",
      box19: "Casilla 19.",
      periodLine: (quarter, year, from, to, calculated, jurisdiction) =>
        `Trimestre ${quarter} de ${year}, con cifras acumuladas ${from} – ${to}. Calculado el ${calculated}. ${jurisdiction}. Nada de esto es una liquidación oficial.`,
      boxes: "Casillas",
      colBox: "Casilla",
      colWhat: "Qué es",
      colAmount: "Importe",
      rules: "Reglas",
      version: "Versión",
      legalPending: "base legal pendiente",
      recheck: (date) => `Volver a comprobar el ${date}.`,
      consulted: "Consultado el",
      assumptions: "Hipótesis",
      missing: "Información que falta",
      quarter: (quarter) => `Trimestre ${quarter}`,
      notFiled: "No presentado",
      filed: "Presentado",
      quarterBox07: (quarter) => `Casilla 07 del trimestre ${quarter}`,
      quarterHint: "Se admite una casilla 07 negativa. No se suma a la casilla 05. Se ignora si ese trimestre no se presentó.",
      priorHint: "Se admite una pérdida. Sin actividad el año anterior, cuenta como cero y se aplica la reducción de 100 EUR.",
      suggestionTitle: "Propuesto a partir de tus facturas y tus movimientos",
      suggestionBody: (used) =>
        `Los tres primeros importes de abajo se rellenan con ${used === 1 ? "1 apunte" : `${used} apuntes`} de 2026: las facturas que emitiste, contadas en su propia fecha, y los movimientos de actividad con datos de IVA — cobros etiquetados como cobro de cliente u otros ingresos, pagos etiquetados como gasto o cotización social, y el IRPF que te retuvieron. Todo sin IVA. Puedes cambiar cada importe.`,
      suggestionLeftOut: (missing, otherLabel, otherCurrency) =>
        `No incluidos: ${missing} sin datos de IVA, ${otherLabel} con otra etiqueta bancaria (nómina, traspasos, pagos de impuestos, devoluciones, préstamos, sin etiqueta), ${otherCurrency} en otra moneda.`,
      suggestionNote:
        "NEVIO no sabe si un gasto es deducible. Quita de los gastos lo que no lo sea y revisa las fechas: son fechas del banco, no de las facturas.",
      income: "Ingresos íntegros computables",
      expenses: "Gastos deducibles, sin la partida a tanto alzado",
      simplified: "Estimación directa simplificada",
      simplifiedHint: "La partida a tanto alzado solo se calcula si respondes sí.",
      no: "No",
      yes: "Sí",
      withholdings: "Retenciones e ingresos a cuenta",
      box07Legend: "Casilla 07 de los trimestres 1 a 3",
      unused: "Resultados negativos de trimestres anteriores aún sin deducir",
      unusedHint: "Indica cero o un importe positivo. Se limita a la casilla 14.",
      priorYear: "Año anterior",
      priorNoActivity: "Sin actividad el año anterior",
      priorNet: "Rendimiento neto de la actividad",
      priorYearNet: "Rendimiento neto de la actividad del año anterior",
      estimating: "Calculando…",
      submit: "Estimar el Modelo 130",
    },
    m303: {
      intro: "Una estimación del IVA de un trimestre de 2026, a partir de las facturas que emitiste en ese trimestre y de los movimientos de actividad con los datos de IVA que indicaste. El IVA se devenga en la fecha de la factura, así que una factura cuenta en el trimestre en que la emitiste, aunque el cliente la pague después. No se guarda nada.",
      quarterOf: "Trimestre de 2026",
      quarter: (quarter) => `Trimestre ${quarter}`,
      credits: "Cuotas a compensar de periodos anteriores (casilla 110)",
      submit: "Estimar el Modelo 303",
      estimateLine: (quarter, from, to) => `Estimación · Trimestre ${quarter} de 2026 · ${from} – ${to}`,
      meaning: {
        "to-pay": "Importe estimado a ingresar",
        zero: "Resultado estimado, nada que ingresar",
        "carry-forward": "Resultado estimado negativo, a compensar en el periodo siguiente",
        "refund-or-carry-forward": "Resultado estimado negativo, se puede pedir la devolución en el último periodo del año o compensarlo",
      },
      counts: (used, missing, otherCurrency, noVat) =>
        `Movimientos usados: ${used}. No incluidos por falta de datos de IVA: ${missing}. No incluidos por estar en otra moneda: ${otherCurrency}. Cobros indicados sin IVA, en ninguna casilla: ${noVat}.`,
      box: "Casilla",
      why: "¿Por qué esta cifra?",
      ruleLabel: "Regla",
      boxLabels: {
        "01": "Base al 4 %",
        "03": "Cuota devengada al 4 %",
        "04": "Base al 10 %",
        "06": "Cuota devengada al 10 %",
        "07": "Base al 21 %",
        "09": "Cuota devengada al 21 %",
        "27": "Total cuota devengada",
        "28": "Base de operaciones interiores corrientes",
        "29": "Cuota soportada en operaciones interiores corrientes",
        "45": "Total a deducir",
        "46": "Resultado del régimen general (27 - 45)",
        "64": "Suma de resultados",
        "66": "Atribuible a la Administración del Estado",
        "110": "Cuotas a compensar de periodos anteriores",
        "78": "Cuotas compensadas en este periodo",
        "87": "Cuotas a compensar en periodos posteriores",
        "69": "Resultado",
        "71": "Resultado de la liquidación",
      },
      assumptions: "Qué supone esta estimación",
      rules: "Reglas y fuentes",
      version: "versión",
      consulted: "consultado el",
    },
    renta: {
      title: "Renta 2026",
      toPay: "A pagar",
      toRecover: "A recuperar",
      net: "Rendimiento neto de la actividad",
      base: "Base liquidable general",
      allowance: "Mínimo personal y familiar",
      stateQuota: "Cuota estatal",
      communityQuota: "Cuota autonómica",
      savingsBaseLine: "Base del ahorro",
      savingsQuotaLine: "Cuota del ahorro",
      assumptions: "Qué supone esta estimación",
      instalments: "Los pagos fraccionados cuentan como 0: los ya ingresados no se tienen en cuenta.",
      setSituation: "Indica tu situación fiscal",
      figures: "Indica tus cifras",
      instalmentsPaid: "Pagos fraccionados ya ingresados en 2026",
      employmentNet: "Rendimiento neto reducido del trabajo",
      employmentNetHint: "Sale del certificado de retenciones que te da tu empresa. Calcúlalo justo debajo.",
      employmentWithholdings: "IRPF retenido en las nóminas",
      savingsBase: "Rentas del ahorro (intereses, dividendos, ganancias)",
      savingsBaseHint: "Se gravan en su propia escala, del 19 % al 30 %, aparte de tu actividad.",
      savingsWithholdings: "IRPF retenido en las rentas del ahorro",
      saveFigures: "Guardar las cifras",
      savingFigures: "Guardando…",
    },
  },
};
