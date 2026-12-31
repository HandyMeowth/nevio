/** A stored city issue may go out only when it is approved and has not already been sent. */
export function cityIssueCanSend(row: { approvedAt: string | null; sentAt: string | null } | null): boolean {
  return Boolean(row?.approvedAt) && !row?.sentAt;
}
