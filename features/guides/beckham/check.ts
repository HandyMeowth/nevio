/**
 * The Beckham Law eligibility check of the article: the closed list of reasons in article 93 of the
 * income tax law and the six-month deadline of Modelo 149 (Reglamento IRPF, art. 116). No figure here
 * comes from the rule registry: the article and its sources carry them.
 */

export const beckhamReasons = ["employee", "remote-employee", "director", "enisa", "startups", "freelance"] as const;
export type BeckhamReason = (typeof beckhamReasons)[number];

export type BeckhamAnswer = {
  /** Tax resident in Spain in any of the five tax years before the move. */
  residentBefore: boolean;
  reason: BeckhamReason;
  /** Start date of the activity in the Spanish Social Security registration, YYYY-MM-DD, or "" when not known yet. */
  startDate: string;
  today: string;
};

export type BeckhamVerdict =
  | { kind: "no"; why: "resident" | "freelance" }
  | { kind: "maybe"; deadline: string | null; late: boolean };

/** The same day six months later, or the last day of that month when it has fewer days. */
export function addSixMonths(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const month = m - 1 + 6;
  const year = y + Math.floor(month / 12);
  const monthIndex = month % 12;
  const last = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const day = Math.min(d, last);
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function beckhamVerdict(answer: BeckhamAnswer): BeckhamVerdict {
  if (answer.residentBefore) {
    return { kind: "no", why: "resident" };
  }
  if (answer.reason === "freelance") {
    return { kind: "no", why: "freelance" };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(answer.startDate)) {
    return { kind: "maybe", deadline: null, late: false };
  }
  const deadline = addSixMonths(answer.startDate);
  return { kind: "maybe", deadline, late: answer.today > deadline };
}
