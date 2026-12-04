import type { ReactNode } from "react";

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-card border border-line bg-surface">
      <table className="w-full min-w-[44rem] border-collapse text-sm [&_tbody_tr:last-child_td]:border-b-0">{children}</table>
    </div>
  );
}

export function Th({ children, numeric = false }: { children: ReactNode; numeric?: boolean }) {
  return (
    <th
      scope="col"
      className={`whitespace-nowrap border-b border-line px-4 py-3 text-xs font-semibold text-muted ${numeric ? "text-right" : "text-left"}`}
    >
      {children}
    </th>
  );
}

export function Td({ children, numeric = false, nowrap = false }: { children: ReactNode; numeric?: boolean; nowrap?: boolean }) {
  return (
    <td className={`border-b border-line px-4 py-3 text-ink ${nowrap ? "whitespace-nowrap " : ""}${numeric ? "text-right tabular-nums" : "text-left"}`}>
      {children}
    </td>
  );
}
