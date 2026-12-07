/**
 * Gains and losses on shares, funds and ETFs, first in, first out (art. 37.2 Ley IRPF):
 * each sale uses up the oldest units bought of the same security first.
 */
export type Operation = {
  security: string;
  kind: "buy" | "sell";
  date: string;
  units: number;
  /** Buy: price paid with fees. Sell: amount received less fees. */
  amountMinor: number;
};

export type GainsResult = {
  gainMinor: number;
  /** Sales of more units than were bought before them: their cost is unknown. */
  unmatched: string[];
  bySecurity: { security: string; gainMinor: number }[];
};

export function fifoGains(operations: readonly Operation[], year: number): GainsResult {
  const ordered = [...operations]
    .filter((op) => op.units > 0 && op.security.trim())
    .sort((a, b) => (a.date === b.date ? (a.kind === "buy" ? -1 : 1) : a.date < b.date ? -1 : 1));
  const lots = new Map<string, { units: number; costMinor: number }[]>();
  const gains = new Map<string, number>();
  const unmatched = new Set<string>();
  for (const op of ordered) {
    const key = op.security.trim().toUpperCase();
    const queue = lots.get(key) ?? [];
    lots.set(key, queue);
    if (op.kind === "buy") {
      queue.push({ units: op.units, costMinor: op.amountMinor });
      continue;
    }
    let left = op.units;
    let cost = 0;
    while (left > 1e-9 && queue.length > 0) {
      const lot = queue[0];
      const take = Math.min(left, lot.units);
      const share = Math.round((lot.costMinor * take) / lot.units);
      cost += share;
      lot.costMinor -= share;
      lot.units -= take;
      left -= take;
      if (lot.units <= 1e-9) queue.shift();
    }
    if (left > 1e-9) unmatched.add(op.security.trim());
    if (op.date.startsWith(String(year))) {
      const soldShare = (op.units - left) / op.units;
      gains.set(key, (gains.get(key) ?? 0) + Math.round(op.amountMinor * soldShare) - cost);
    }
  }
  const bySecurity = Array.from(gains.entries()).map(([security, gainMinor]) => ({ security, gainMinor }));
  return { gainMinor: bySecurity.reduce((sum, row) => sum + row.gainMinor, 0), unmatched: Array.from(unmatched), bySecurity };
}
