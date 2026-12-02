import type { UiLocale } from "@/lib/i18n/locale";

/** Text of the CSV import screen. Plain data, so the client component can import it. */
export type ImporterText = {
  loadFailedTitle: string;
  loadFailed: string;
  eyebrow: string;
  title: string;
  intro: string;
  back: string;
  notMapped: string;
  chooseColumn: string;
  amountColumns: string;
  oneAmount: string;
  splitAmount: string;
  bookingDate: string;
  description: string;
  debit: string;
  credit: string;
  amount: string;
  valueDate: string;
  balance: string;
  result: (imported: number, duplicates: number, rejected: number) => string;
  line: (line: number, reason: string) => string;
  importing: string;
  importButton: string;
  account: string;
  useAccount: string;
  useAccountHint: string;
  noAccount: string;
  storedIn: (currencyName: string, code: string) => string;
  newAccount: string;
  accountName: string;
  currency: string;
  ibanLast4: string;
  ibanHint: string;
  saving: string;
  createAccount: string;
  fileTitle: string;
  fileNote: string;
  file: string;
  fileHint: string;
  reading: string;
  readColumns: string;
  header: (line: number) => string;
  noSamples: string;
};

export const importerText: Record<UiLocale, ImporterText> = {
  en: {
    loadFailedTitle: "Accounts could not be loaded",
    loadFailed: "The accounts could not be read.",
    eyebrow: "Transactions",
    title: "Import a CSV",
    intro: "Choose or create an account, map the columns from your bank export, and import the rows. Rejected rows stay visible. Nothing is imported silently.",
    back: "Back to transactions",
    notMapped: "Not mapped",
    chooseColumn: "Choose a column",
    amountColumns: "Amount columns",
    oneAmount: "One amount column",
    splitAmount: "Separate debit and credit columns",
    bookingDate: "Booking date",
    description: "Description",
    debit: "Debit",
    credit: "Credit",
    amount: "Amount",
    valueDate: "Value date",
    balance: "Balance",
    result: (imported, duplicates, rejected) => `Imported ${imported}. Duplicates skipped ${duplicates}. Rejected ${rejected}.`,
    line: (line, reason) => `Line ${line}: ${reason}`,
    importing: "Importing…",
    importButton: "Import transactions",
    account: "Account",
    useAccount: "Use an account",
    useAccountHint: "The file's amounts are stored in this account's currency.",
    noAccount: "No bank account yet. Create one to import a file.",
    storedIn: (currencyName, code) => `Transactions from the file are stored in ${currencyName} (${code}).`,
    newAccount: "New account",
    accountName: "Account name",
    currency: "Currency",
    ibanLast4: "IBAN last four characters",
    ibanHint: "Optional. Never enter the full IBAN or a bank password.",
    saving: "Saving…",
    createAccount: "Create account",
    fileTitle: "CSV file",
    fileNote: "Up to 5 MB and 10,000 rows. The file is read for this import and then discarded. It is not stored.",
    file: "Bank CSV",
    fileHint: "Choose the export from your bank, then read its columns.",
    reading: "Reading…",
    readColumns: "Read columns",
    header: (line) => `Header on line ${line}. Map the columns, then import.`,
    noSamples: "No example rows below the header.",
  },
  es: {
    loadFailedTitle: "No se han podido cargar las cuentas",
    loadFailed: "No se han podido leer las cuentas.",
    eyebrow: "Movimientos",
    title: "Importar un CSV",
    intro: "Elige o crea una cuenta, indica a qué corresponde cada columna del archivo de tu banco e importa las filas. Las filas rechazadas quedan a la vista. Nada se importa sin que lo veas.",
    back: "Volver a los movimientos",
    notMapped: "Sin asignar",
    chooseColumn: "Elige una columna",
    amountColumns: "Columnas de importe",
    oneAmount: "Una sola columna de importe",
    splitAmount: "Columnas separadas de cargo y abono",
    bookingDate: "Fecha de operación",
    description: "Descripción",
    debit: "Cargo",
    credit: "Abono",
    amount: "Importe",
    valueDate: "Fecha valor",
    balance: "Saldo",
    result: (imported, duplicates, rejected) => `Importados: ${imported}. Duplicados omitidos: ${duplicates}. Rechazados: ${rejected}.`,
    line: (line, reason) => `Línea ${line}: ${reason}`,
    importing: "Importando…",
    importButton: "Importar movimientos",
    account: "Cuenta",
    useAccount: "Usar una cuenta",
    useAccountHint: "Los importes del archivo se guardan en la moneda de esta cuenta.",
    noAccount: "Aún no hay ninguna cuenta bancaria. Crea una para importar un archivo.",
    storedIn: (currencyName, code) => `Los movimientos del archivo se guardan en ${currencyName} (${code}).`,
    newAccount: "Nueva cuenta",
    accountName: "Nombre de la cuenta",
    currency: "Moneda",
    ibanLast4: "Últimos cuatro caracteres del IBAN",
    ibanHint: "Opcional. No escribas nunca el IBAN completo ni la contraseña del banco.",
    saving: "Guardando…",
    createAccount: "Crear cuenta",
    fileTitle: "Archivo CSV",
    fileNote: "Hasta 5 MB y 10.000 filas. El archivo se lee para esta importación y luego se descarta. No se guarda.",
    file: "CSV del banco",
    fileHint: "Elige el archivo exportado de tu banco y después lee sus columnas.",
    reading: "Leyendo…",
    readColumns: "Leer columnas",
    header: (line) => `Cabecera en la línea ${line}. Asigna las columnas y después importa.`,
    noSamples: "No hay filas de ejemplo debajo de la cabecera.",
  },
};
