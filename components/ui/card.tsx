import type { ReactNode } from "react";

export function Card({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <div id={id} className={`rounded-card border border-line bg-surface shadow-card ${className}`}>
      {children}
    </div>
  );
}
