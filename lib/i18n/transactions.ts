import type { UiLocale } from "@/lib/i18n/locale";

/** Text of the Transactions page and its row editors. Plain data, so client components can import it. */
export type TransactionsText = {
  categories: Record<string, string>;
  kinds: Record<string, string>;
  scopes: Record<"unreviewed" | "business" | "personal", string>;
  vat: Record<"rate_21" | "rate_10" | "rate_4" | "no_vat", string>;
  review: {
    title: string;
    intro: string;
    uncategorized: string;
    uncategorizedNote: string;
    unreviewed: string;
    unreviewedNote: string;
    missingVat: string;
    missingVatNote: string;
    open: string;
    clear: string;
    allDone: string;
  };
  page: {
    loadFailedTitle: string;
    loadFailed: string;
    eyebrow: string;
    title: string;
    intro: string;
    importCsv: string;
    account: string;
    allAccounts: string;
    category: string;
    allCategories: string;
    activity: string;
    allActivities: string;
    from: string;
    to: string;
    search: string;
    uncategorizedOnly: string;
    applyFilters: string;
    clear: string;
    scopeTitle: string;
    scopeNote: string;
    listTitle: string;
    noneFiltered: string;
    noneYet: string;
    emptyPage: string;
    backFirst: string;
    showing: (first: number, last: number, total: number) => string;
    thDate: string;
    thDescription: string;
    thAmount: string;
    thAction: string;
    accountFallback: string;
    delete: string;
    deleteConfirm: string;
    previous: string;
    next: string;
    pageOf: (page: number, count: number) => string;
    rulesTitle: string;
    rulesNote: string;
    noRules: string;
    thText: string;
    deleteRule: string;
    deleteRuleConfirm: string;
    importsTitle: string;
    importsNote: string;
    noImports: string;
    thFile: string;
    thImported: string;
    thDuplicates: string;
    thRejected: string;
    deleteImport: string;
    deleteImportConfirm: string;
  };
  editors: {
    suggested: string;
    confirmed: string;
    categoryAria: string;
    chooseCategory: string;
    applySimilar: string;
    saving: string;
    saveCategory: string;
    scopeAria: string;
    saveActivity: string;
    markBusiness: string;
    markPersonal: string;
    vatAria: string;
    chooseVat: string;
    withholdingAria: string;
    chooseWithholding: string;
    withholding: (percent: number) => string;
    split: (base: string, vat: string, withheld: string | null) => string;
    notStated: string;
    saveVat: string;
    deleting: string;
    cancel: string;
  };
};

export const transactionsText: Record<UiLocale, TransactionsText> = {
  en: {
    categories: {
      salary: "Salary",
      client_receipt: "Client receipt",
      other_income: "Other income",
      rent: "Rent",
      energy: "Energy",
      telecom_software: "Telecom and software",
      transport: "Transport",
      meals: "Meals",
      groceries: "Groceries",
      insurance: "Insurance",
      bank_fees: "Bank fees",
      healthcare: "Healthcare",
      professional_services: "Professional services",
      other_expense: "Other expense",
      own_account_transfer: "Transfer between own accounts",
      tax_payment: "Tax payment",
      social_contribution: "Social contribution payment",
      refund: "Refund",
      loan: "Loan",
      uncategorized: "Uncategorized",
    },
    kinds: {
      income: "Income",
      expense: "Expense",
      transfer: "Transfer",
      tax_social: "Tax or social payment",
      refund: "Refund",
      financing: "Financing",
    },
    scopes: { unreviewed: "Not reviewed", business: "Business", personal: "Personal" },
    vat: { rate_21: "VAT 21%", rate_10: "VAT 10%", rate_4: "VAT 4%", no_vat: "No VAT" },
    review: {
      title: "Left to settle",
      intro: "Until these are settled, your estimates leave them out.",
      uncategorized: "With no category",
      uncategorizedNote: "NEVIO does not know what they are.",
      unreviewed: "Activity or personal, undecided",
      unreviewedNote: "They count in no estimate.",
      missingVat: "Activity with no VAT detail",
      missingVatNote: "The Modelo 303 and the Modelo 130 leave them out.",
      open: "Review them",
      clear: "See every movement",
      allDone: "Nothing left: every movement carries its category, its activity and its VAT.",
    },
    page: {
      loadFailedTitle: "Transactions could not be loaded",
      loadFailed: "The transactions could not be read.",
      eyebrow: "Transactions",
      title: "Bank transactions",
      intro: "Imported bank movements. A category is a bank label, not a tax classification. Totals are not shown here.",
      importCsv: "Import CSV",
      account: "Account",
      allAccounts: "All accounts",
      category: "Category",
      allCategories: "All categories",
      activity: "Activity",
      allActivities: "All activities",
      from: "From",
      to: "To",
      search: "Search",
      uncategorizedOnly: "Uncategorized only",
      applyFilters: "Apply filters",
      clear: "Clear",
      scopeTitle: "Business or personal",
      scopeNote: "These actions change only the movements on that account that are still not reviewed.",
      listTitle: "Transactions",
      noneFiltered: "No transactions match these filters.",
      noneYet: "No transactions yet. Import a CSV export from your bank.",
      emptyPage: "This page is empty.",
      backFirst: "Back to the first page",
      showing: (first, last, total) => `Showing ${first}–${last} of ${total}.`,
      thDate: "Date",
      thDescription: "Description",
      thAmount: "Amount",
      thAction: "Action",
      accountFallback: "Account",
      delete: "Delete",
      deleteConfirm: "Delete this transaction? This cannot be undone.",
      previous: "Previous",
      next: "Next",
      pageOf: (page, count) => `Page ${page} of ${count}`,
      rulesTitle: "Your rules",
      rulesNote:
        "A rule matches when the normalized description contains its text. It is used on future imports and on transactions you have not confirmed. Deleting a rule leaves saved transactions as they are.",
      noRules: "No rules yet. Save a category and apply it to similar transactions to create one.",
      thText: "Text",
      deleteRule: "Delete rule",
      deleteRuleConfirm: "Delete this rule? Transactions already saved stay as they are.",
      importsTitle: "Imports",
      importsNote: "Deleting an import removes the transactions it added. The file itself was never stored.",
      noImports: "No imports yet.",
      thFile: "File",
      thImported: "Imported",
      thDuplicates: "Duplicates",
      thRejected: "Rejected",
      deleteImport: "Delete import",
      deleteImportConfirm: "Delete this import and the transactions it added? This cannot be undone.",
    },
    editors: {
      suggested: "Suggested",
      confirmed: "Confirmed",
      categoryAria: "Transaction category",
      chooseCategory: "Choose a category",
      applySimilar: "Apply to similar transactions and future imports",
      saving: "Saving…",
      saveCategory: "Save category",
      scopeAria: "Business or personal",
      saveActivity: "Save activity",
      markBusiness: "Mark all unreviewed movements of this account as business",
      markPersonal: "Mark all unreviewed movements of this account as personal",
      vatAria: "VAT of this movement",
      chooseVat: "Choose the VAT",
      withholdingAria: "Income tax withheld by the client",
      chooseWithholding: "Choose the withholding",
      withholding: (percent) => (percent === 0 ? "No withholding" : `Withholding ${percent}%`),
      split: (base, vat, withheld) => `Base ${base} · VAT ${vat}${withheld === null ? "" : ` · Withheld ${withheld}`}`,
      notStated: "Not stated yet. This movement counts for no VAT total.",
      saveVat: "Save VAT details",
      deleting: "Deleting…",
      cancel: "Cancel",
    },
  },
  es: {
    categories: {
      salary: "Nómina",
      client_receipt: "Cobro de cliente",
      other_income: "Otros ingresos",
      rent: "Alquiler",
      energy: "Energía",
      telecom_software: "Telecomunicaciones y software",
      transport: "Transporte",
      meals: "Comidas",
      groceries: "Supermercado",
      insurance: "Seguros",
      bank_fees: "Comisiones bancarias",
      healthcare: "Salud",
      professional_services: "Servicios profesionales",
      other_expense: "Otros gastos",
      own_account_transfer: "Traspaso entre cuentas propias",
      tax_payment: "Pago de impuestos",
      social_contribution: "Pago de cotización social",
      refund: "Devolución",
      loan: "Préstamo",
      uncategorized: "Sin categoría",
    },
    kinds: {
      income: "Ingreso",
      expense: "Gasto",
      transfer: "Traspaso",
      tax_social: "Pago de impuestos o cotizaciones",
      refund: "Devolución",
      financing: "Financiación",
    },
    scopes: { unreviewed: "Sin revisar", business: "Actividad", personal: "Personal" },
    vat: { rate_21: "IVA 21 %", rate_10: "IVA 10 %", rate_4: "IVA 4 %", no_vat: "Sin IVA" },
    review: {
      title: "Lo que falta por completar",
      intro: "Mientras no los completes, tus estimaciones los dejan fuera.",
      uncategorized: "Sin categoría",
      uncategorizedNote: "NEVIO no sabe qué son.",
      unreviewed: "Sin decidir si son de la actividad",
      unreviewedNote: "No cuentan en ninguna estimación.",
      missingVat: "De la actividad, sin datos de IVA",
      missingVatNote: "El Modelo 303 y el Modelo 130 los dejan fuera.",
      open: "Revisarlos",
      clear: "Ver todos los movimientos",
      allDone: "No queda nada: todos tus movimientos tienen categoría, actividad e IVA.",
    },
    page: {
      loadFailedTitle: "No se han podido cargar los movimientos",
      loadFailed: "No se han podido leer los movimientos.",
      eyebrow: "Movimientos",
      title: "Movimientos bancarios",
      intro: "Movimientos bancarios importados. Una categoría es una etiqueta bancaria, no una clasificación fiscal. Aquí no se muestran totales.",
      importCsv: "Importar CSV",
      account: "Cuenta",
      allAccounts: "Todas las cuentas",
      category: "Categoría",
      allCategories: "Todas las categorías",
      activity: "Actividad",
      allActivities: "Todos",
      from: "Desde",
      to: "Hasta",
      search: "Buscar",
      uncategorizedOnly: "Solo sin categoría",
      applyFilters: "Aplicar filtros",
      clear: "Quitar filtros",
      scopeTitle: "Actividad o personal",
      scopeNote: "Estas acciones solo cambian los movimientos de esa cuenta que siguen sin revisar.",
      listTitle: "Movimientos",
      noneFiltered: "Ningún movimiento coincide con estos filtros.",
      noneYet: "Aún no hay movimientos. Importa un CSV exportado de tu banco.",
      emptyPage: "Esta página está vacía.",
      backFirst: "Volver a la primera página",
      showing: (first, last, total) => `Mostrando ${first}–${last} de ${total}.`,
      thDate: "Fecha",
      thDescription: "Descripción",
      thAmount: "Importe",
      thAction: "Acción",
      accountFallback: "Cuenta",
      delete: "Eliminar",
      deleteConfirm: "¿Eliminar este movimiento? No se puede deshacer.",
      previous: "Anterior",
      next: "Siguiente",
      pageOf: (page, count) => `Página ${page} de ${count}`,
      rulesTitle: "Tus reglas",
      rulesNote:
        "Una regla se aplica cuando la descripción normalizada contiene su texto. Se usa en las próximas importaciones y en los movimientos que no has confirmado. Eliminar una regla no cambia los movimientos ya guardados.",
      noRules: "Aún no hay reglas. Guarda una categoría y aplícala a los movimientos parecidos para crear una.",
      thText: "Texto",
      deleteRule: "Eliminar regla",
      deleteRuleConfirm: "¿Eliminar esta regla? Los movimientos ya guardados se quedan como están.",
      importsTitle: "Importaciones",
      importsNote: "Eliminar una importación borra los movimientos que añadió. El archivo nunca se guardó.",
      noImports: "Aún no hay importaciones.",
      thFile: "Archivo",
      thImported: "Importados",
      thDuplicates: "Duplicados",
      thRejected: "Rechazados",
      deleteImport: "Eliminar importación",
      deleteImportConfirm: "¿Eliminar esta importación y los movimientos que añadió? No se puede deshacer.",
    },
    editors: {
      suggested: "Sugerida",
      confirmed: "Confirmada",
      categoryAria: "Categoría del movimiento",
      chooseCategory: "Elige una categoría",
      applySimilar: "Aplicar a los movimientos parecidos y a las próximas importaciones",
      saving: "Guardando…",
      saveCategory: "Guardar categoría",
      scopeAria: "Actividad o personal",
      saveActivity: "Guardar",
      markBusiness: "Marcar como actividad todos los movimientos sin revisar de esta cuenta",
      markPersonal: "Marcar como personales todos los movimientos sin revisar de esta cuenta",
      vatAria: "IVA de este movimiento",
      chooseVat: "Elige el IVA",
      withholdingAria: "IRPF retenido por el cliente",
      chooseWithholding: "Elige la retención",
      withholding: (percent) => (percent === 0 ? "Sin retención" : `Retención ${percent} %`),
      split: (base, vat, withheld) => `Base ${base} · IVA ${vat}${withheld === null ? "" : ` · Retenido ${withheld}`}`,
      notStated: "Sin indicar. Este movimiento no cuenta en ningún total de IVA.",
      saveVat: "Guardar datos de IVA",
      deleting: "Eliminando…",
      cancel: "Cancelar",
    },
  },
};
