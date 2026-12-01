import type { ReactNode } from "react";

const variants = {
  neutral: "bg-cream text-navy",
  brand: "bg-brand-soft text-brand-action",
  positive: "bg-sage-soft text-sage-ink",
  attention: "bg-coral-soft text-coral-ink",
} as const;

export function Badge({
  children,
  variant = "neutral",
}: {
  children: ReactNode;
  variant?: keyof typeof variants;
}) {
  return (
    <span className={`inline-flex items-center rounded-pill px-2.5 py-1 text-xs font-semibold ${variants[variant]}`}>
      {children}
    </span>
  );
}
