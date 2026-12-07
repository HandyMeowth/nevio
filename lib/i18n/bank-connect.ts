import type { UiLocale } from "@/lib/i18n/locale";

type BankConnectText = {
  title: string;
  intro: string;
  account: string;
  bank: string;
  chooseBank: string;
  connect: string;
  noAccount: string;
  listFailed: string;
  privacy: string;
  outcomes: Record<"off" | "input" | "bank" | "cancelled" | "noaccount" | "expired" | "disconnected", string>;
  connected: string;
  connection: (bank: string, account: string, until: string, last: string | null) => string;
  expiredLine: (bank: string, account: string) => string;
  syncNow: string;
  disconnect: string;
  auto: string;
  done: (added: number, known: number) => string;
};

export const bankConnectText: Record<UiLocale, BankConnectText> = {
  en: {
    title: "Connect your bank",
    intro: "Instead of a CSV file, NEVIO can read the last 90 days of one account directly from your bank. You consent on your bank's own page; NEVIO can only read, never pay or move money.",
    account: "Into the NEVIO account",
    bank: "Your bank",
    chooseBank: "Choose your bank",
    connect: "Connect and import",
    noAccount: "First add an account below, then connect it.",
    listFailed: "The list of banks could not be loaded. Use a CSV file for now.",
    privacy: "Read access through Enable Banking, a licensed account information provider. Your bank password never reaches NEVIO.",
    outcomes: {
      off: "The bank connection is not available yet.",
      input: "Choose an account and a bank, then try again.",
      bank: "The bank did not answer as expected. Try again, or import a CSV file.",
      cancelled: "The connection was cancelled. Nothing was imported.",
      noaccount: "The bank shared no account in that currency. Nothing was imported.",
      expired: "The bank consent has ended. Connect the bank again below.",
      disconnected: "The bank was disconnected. The movements already imported stay.",
    },
    connected: "Connected accounts",
    connection: (bank, account, until, last) => `${bank} → ${account}. Consent until ${until}.${last ? ` Last read ${last}.` : ""}`,
    expiredLine: (bank, account) => `${bank} → ${account}. The consent has ended: connect it again.`,
    syncNow: "Read new movements",
    disconnect: "Disconnect",
    auto: "NEVIO reads new movements by itself when you open Transactions, at most twice a day.",
    done: (added, known) => `Imported: ${added} new movement${added === 1 ? "" : "s"}, ${known} already in NEVIO.`,
  },
  es: {
    title: "Conecta tu banco",
    intro: "En vez de un fichero CSV, NEVIO puede leer los últimos 90 días de una cuenta directamente de tu banco. Das tu consentimiento en la página de tu banco; NEVIO solo puede leer, nunca pagar ni mover dinero.",
    account: "En la cuenta de NEVIO",
    bank: "Tu banco",
    chooseBank: "Elige tu banco",
    connect: "Conectar e importar",
    noAccount: "Primero añade una cuenta abajo y después conéctala.",
    listFailed: "No se pudo cargar la lista de bancos. Usa un fichero CSV de momento.",
    privacy: "Acceso de lectura a través de Enable Banking, un proveedor autorizado de información de cuentas. Tu contraseña del banco nunca llega a NEVIO.",
    outcomes: {
      off: "La conexión con el banco aún no está disponible.",
      input: "Elige una cuenta y un banco e inténtalo de nuevo.",
      bank: "El banco no respondió como se esperaba. Inténtalo de nuevo o importa un fichero CSV.",
      cancelled: "Se canceló la conexión. No se importó nada.",
      noaccount: "El banco no compartió ninguna cuenta en esa moneda. No se importó nada.",
      expired: "El consentimiento del banco ha terminado. Vuelve a conectar el banco abajo.",
      disconnected: "Banco desconectado. Los movimientos ya importados se quedan.",
    },
    connected: "Cuentas conectadas",
    connection: (bank, account, until, last) => `${bank} → ${account}. Consentimiento hasta el ${until}.${last ? ` Última lectura: ${last}.` : ""}`,
    expiredLine: (bank, account) => `${bank} → ${account}. El consentimiento ha terminado: vuelve a conectarlo.`,
    syncNow: "Leer movimientos nuevos",
    disconnect: "Desconectar",
    auto: "NEVIO lee los movimientos nuevos solo cuando abres Movimientos, como mucho dos veces al día.",
    done: (added, known) => `Importado: ${added} movimiento${added === 1 ? "" : "s"} nuevo${added === 1 ? "" : "s"}, ${known} ya estaba${known === 1 ? "" : "n"} en NEVIO.`,
  },
};
