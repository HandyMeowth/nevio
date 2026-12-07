/**
 * The columns of a bank file, guessed from their names, so most Spanish banks need no mapping by hand.
 * A guess only pre-selects the fields: the person sees the preview and can change any of them.
 */

export type GuessedMapping = {
  mode: "amount" | "split";
  date: string;
  description: string;
  amount: string;
  debit: string;
  credit: string;
  valueDate: string;
  balance: string;
};

function plain(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z]+/g, " ")
    .trim();
}

/** The first column whose name matches a pattern, trying the patterns in order of preference. */
function pick(columns: readonly string[], patterns: readonly RegExp[], taken: Set<string>): string {
  for (const pattern of patterns) {
    const found = columns.find((column) => !taken.has(column) && pattern.test(plain(column)));
    if (found) {
      taken.add(found);
      return found;
    }
  }
  return "";
}

export function guessMapping(columns: readonly string[]): GuessedMapping {
  const taken = new Set<string>();
  const valueDate = pick(columns, [/^f(echa)? ?valor$/, /^value date$/], taken);
  const date = pick(
    columns,
    [/^f(echa)? ?(de )?operacion$/, /^fecha contable$/, /^fecha$/, /^completed date$/, /^booking date$/, /^started date$/, /^date$/, /^fecha/, /date/],
    taken,
  );
  const balance = pick(columns, [/^saldo/, /^balance$/], taken);
  const description = pick(
    columns,
    [/^concepto$/, /^descripcion$/, /^description$/, /^movimiento$/, /^detalle/, /^concepto/, /^descripcion/, /^beneficiario/, /^payee$/, /^reference$/],
    taken,
  );
  const amount = pick(columns, [/^importe$/, /^importe eur$/, /^amount$/, /^cantidad$/, /^importe/, /^amount/], taken);
  if (amount) {
    return { mode: "amount", date, description, amount, debit: "", credit: "", valueDate, balance };
  }
  const debit = pick(columns, [/^cargo/, /^debe$/, /^debit/, /^gasto/], taken);
  const credit = pick(columns, [/^abono/, /^haber$/, /^credit/, /^ingreso/], taken);
  return { mode: debit && credit ? "split" : "amount", date, description, amount: "", debit, credit, valueDate, balance };
}
