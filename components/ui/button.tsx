import type { ComponentProps } from "react";

export type ButtonVariant = "primary" | "secondary" | "tertiary" | "destructive";

const variants: Record<ButtonVariant, string> = {
  // Green on purpose: a button that does something must stand out from the violet brand surfaces.
  primary: "bg-sage text-white hover:bg-sage-ink",
  secondary: "border border-line bg-surface text-ink hover:bg-cream",
  tertiary: "bg-transparent text-ink hover:bg-brand-soft",
  destructive: "bg-coral-ink text-white hover:brightness-95",
};

export function buttonClassName(variant: ButtonVariant = "primary", className = "") {
  return [
    "inline-flex h-11 items-center justify-center rounded-control px-5 text-sm font-semibold transition-colors",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
    "disabled:cursor-not-allowed disabled:opacity-60",
    variants[variant],
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
};

export function Button({ variant = "primary", className = "", type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClassName(variant, className)} {...props} />;
}
