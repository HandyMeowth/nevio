/** What is left to settle before the estimates can count a movement. A count, never an amount. */
export type ReviewQueue = {
  /** Movements with no bank category yet. */
  uncategorized: number;
  /** Movements whose activity scope is still undecided: they count in no estimate. */
  unreviewed: number;
  /** Activity movements with no VAT detail: the Modelo 303 and the Modelo 130 leave them out. */
  missingVat: number;
};

export function reviewQueueTotal(queue: ReviewQueue): number {
  return queue.uncategorized + queue.unreviewed + queue.missingVat;
}
