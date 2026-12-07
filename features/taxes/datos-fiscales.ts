/**
 * Reads the text of the AEAT "Consulta de Datos Fiscales" page, copied from the browser and pasted into NEVIO.
 * The page is a set of tables under capitalised headings, one movement per row, columns separated by tabs.
 * Only the figures the Renta form needs are read. The text is read in the browser and never stored.
 */

export type DatosFiscales = {
  /** The year in the page title. Null when the title was not copied. */
  year: number | null;
  employment: {
    payers: number;
    /** Cash pay, pay during sick leave, pay in kind and the payment on account not charged to the employee. */
    grossMinor: number;
    /** Employee Social Security contributions (gastos deducibles). */
    socialMinor: number;
    /** Withholdings, withholdings on sick pay and payments on account on pay in kind. */
    withholdingsMinor: number;
  } | null;
  savings: {
    /** Interest, dividends and the yield of bonds and notes. Losses on bonds offset gains. */
    baseMinor: number;
    withholdingsMinor: number;
    lines: number;
  } | null;
  /** Modelo 130 instalments, when the page lists them. */
  instalmentsMinor: number | null;
  /** Sales of shares or funds: the gain needs the purchase price, which the page does not give. */
  salesToCheck: number;
};

/** "1.234,56", "-0,82" or blank to cents. Blank is zero. */
export function amountMinor(value: string | undefined): number {
  const clean = (value ?? "").trim().replace(/\s/g, "").replace(/\./g, "").replace(",", ".");
  if (!/^-?\d+(\.\d{1,2})?$/.test(clean)) {
    return 0;
  }
  return Math.round(Number(clean) * 100);
}

type Table = { heading: string; header: string[]; rows: string[][] };

function normalise(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/** A row of data starts with the AEAT's own line code, such as RTA0001 or CB00002. */
const rowCode = /^[A-Z]{2,4}\d{3,6}$/;

function readTables(text: string): Table[] {
  const tables: Table[] = [];
  let current: Table | null = null;
  for (const raw of text.replace(/\r/g, "").split("\n")) {
    const cells = raw.split("\t").map((cell) => cell.trim());
    const first = cells[0] ?? "";
    if (cells.length === 1 && first.length > 6 && first === first.toUpperCase() && /[A-ZÁÉÍÓÚÑ]/.test(first)) {
      current = { heading: normalise(first), header: [], rows: [] };
      tables.push(current);
      continue;
    }
    if (!current) {
      continue;
    }
    if (normalise(first) === "codigo" && cells.length > 2) {
      current.header = cells.map(normalise);
    } else if (rowCode.test(first) && current.header.length > 0) {
      current.rows.push(cells);
    }
  }
  return tables;
}

function column(table: Table, row: string[], name: string, options: { exact?: boolean } = {}): string | undefined {
  const target = normalise(name);
  const index = table.header.findIndex((cell) => (options.exact ? cell === target : cell.startsWith(target)));
  return index >= 0 ? row[index] : undefined;
}

function sum(table: Table, name: string, options: { exact?: boolean } = {}): number {
  return table.rows.reduce((total, row) => total + amountMinor(column(table, row, name, options)), 0);
}

export function readDatosFiscales(text: string): DatosFiscales {
  const yearMatch = /Datos Fiscales\s+(\d{4})/i.exec(text);
  const tables = readTables(text);
  const find = (start: string) => tables.filter((table) => table.heading.startsWith(normalise(start)));

  let employment: DatosFiscales["employment"] = null;
  for (const table of find("rendimientos de trabajo")) {
    const paidOnAccount = sum(table, "ingresos a cuenta", { exact: true });
    const charged = sum(table, "ingresos a cuenta repercutidos", { exact: true });
    const previous: NonNullable<DatosFiscales["employment"]> = employment ?? { payers: 0, grossMinor: 0, socialMinor: 0, withholdingsMinor: 0 };
    employment = {
      payers: previous.payers + table.rows.length,
      grossMinor:
        previous.grossMinor +
        sum(table, "retribuciones dinerarias", { exact: true }) +
        sum(table, "retribuciones dinerarias por incapacidad laboral", { exact: true }) +
        sum(table, "retribuciones en especie", { exact: true }) +
        // A payment on account the employer did not charge to the employee is income too.
        Math.max(0, paidOnAccount - charged),
      socialMinor: previous.socialMinor + sum(table, "gastos deducibles", { exact: true }),
      withholdingsMinor:
        previous.withholdingsMinor +
        sum(table, "retenciones", { exact: true }) +
        sum(table, "retenciones de retribuciones por incapacidad laboral", { exact: true }) +
        paidOnAccount,
    };
  }

  let savings: DatosFiscales["savings"] = null;
  const addSavings = (baseMinor: number, withholdingsMinor: number, lines: number) => {
    const previous: NonNullable<DatosFiscales["savings"]> = savings ?? { baseMinor: 0, withholdingsMinor: 0, lines: 0 };
    savings = { baseMinor: previous.baseMinor + baseMinor, withholdingsMinor: previous.withholdingsMinor + withholdingsMinor, lines: previous.lines + lines };
  };
  for (const table of find("rendimientos de cuentas bancarias")) {
    addSavings(sum(table, "rendimientos dinerarios") + sum(table, "rendimientos en especie"), sum(table, "retenciones") + sum(table, "ingresos a cuenta"), table.rows.length);
  }
  for (const table of find("rendimientos explicitos de capital mobiliario")) {
    addSavings(sum(table, "importe integro") - sum(table, "gastos deducibles"), sum(table, "retenciones"), table.rows.length);
  }
  for (const table of find("rendimientos implicitos de capital mobiliario")) {
    addSavings(sum(table, "rendimiento"), sum(table, "retencion"), table.rows.length);
  }
  for (const table of find("dividendos")) {
    addSavings(sum(table, "importe integro") - sum(table, "gastos deducibles"), sum(table, "retenciones"), table.rows.length);
  }

  // The instalments table is read only when it names an amount column, so an unknown layout reads nothing.
  let instalmentsMinor: number | null = null;
  for (const table of find("pagos fraccionados")) {
    if (table.header.some((cell) => cell.startsWith("importe"))) {
      instalmentsMinor = (instalmentsMinor ?? 0) + sum(table, "importe");
    }
  }

  const salesToCheck = find("ventas de activos financieros").reduce((total, table) => total + table.rows.length, 0) +
    find("transmisiones de").reduce((total, table) => total + table.rows.length, 0);

  return { year: yearMatch ? Number(yearMatch[1]) : null, employment, savings, instalmentsMinor, salesToCheck };
}
