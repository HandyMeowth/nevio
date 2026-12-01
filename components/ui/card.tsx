import type { ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-line bg-surface shadow-[0_8px_28px_rgba(11,18,32,0.06)] ${className}`}>
      {children}
    </div>
  );
}
