/**
 * NEVIO brand tokens, Direction D (D27). Hex values here are the source of truth.
 * `app/globals.css` must carry the same literals. `lib/brand/tokens.test.ts` checks that.
 *
 * `#6A3FF2` is the brand purple and the button fill: white text on it clears WCAG AA.
 * `#A78BFA` is the lavender of gradients and accents. `#0B0B2B` is the midnight navy of text.
 */
export const brandPalette = {
  brand500: "#6A3FF2",
  brand100: "#EDE9FF",
  brandAction: "#6A3FF2",
  brandActionHover: "#5125D8",
  navy950: "#0B0B2B",
  navyHover: "#1F1F4D",
  sage500: "#10B981",
  sageInk: "#047857",
  coral500: "#F97373",
  coralInk: "#9F2D2D",
  cream50: "#FFF9F2",
  white: "#FFFFFF",
  slate500: "#64748B",
  muted: "#655F80",
  border: "#E7E5EF",
  focusOnDark: "#E4D8FF",
  lavender50: "#F8F6FE",
  lavender200: "#F1ECFF",
  indigo900: "#0B0B2B",
  lavender400: "#A78BFA",
} as const;

export const brandRadii = {
  card: "16px",
  control: "10px",
  pill: "999px",
} as const;

export const brandShadows = {
  card: "0 10px 30px rgba(81, 37, 216, 0.08)",
  popover: "0 14px 40px rgba(81, 37, 216, 0.16)",
} as const;

export const brandType = {
  family: "Inter",
  displayFamily: "Inter",
  fallback: "sans-serif",
  roles: {
    display: { weight: 700, lineHeight: 1.05, case: "sentence" },
    h1: { weight: 600, lineHeight: 1.15, case: "sentence" },
    h2: { weight: 600, lineHeight: 1.25, case: "sentence" },
    h3: { weight: 600, lineHeight: 1.35, case: "sentence" },
    body: { weight: 400, lineHeight: 1.5, case: "sentence" },
    label: { weight: 500, lineHeight: 1.4, case: "sentence" },
    numeric: { feature: "tabular-nums" },
  },
} as const;

export const brandColorUsage = [
  { token: "brand-500", hex: brandPalette.brand500, usage: "Primary brand violet. Large surfaces and the symbol." },
  { token: "brand-action", hex: brandPalette.brandAction, usage: "Button fill, the logo ribbon and small violet text. Darkened for contrast." },
  { token: "brand-100", hex: brandPalette.brand100, usage: "Soft violet surfaces." },
  { token: "navy-950", hex: brandPalette.navy950, usage: "Primary text and dark surfaces." },
  { token: "sage-500", hex: brandPalette.sage500, usage: "Positive marker. Not used as small white text." },
  { token: "sage-ink", hex: brandPalette.sageInk, usage: "Positive text and icons on light surfaces." },
  { token: "coral-500", hex: brandPalette.coral500, usage: "Attention marker. Not a general accent." },
  { token: "coral-ink", hex: brandPalette.coralInk, usage: "Warning text and destructive button fill." },
  { token: "cream-50", hex: brandPalette.cream50, usage: "Application background. Cards stay white." },
  { token: "white", hex: brandPalette.white, usage: "Card and input surfaces." },
  { token: "slate-500", hex: brandPalette.slate500, usage: "Guideline secondary color. Not used for small text on cream." },
  { token: "muted", hex: brandPalette.muted, usage: "Secondary text on cream and white." },
  { token: "border", hex: brandPalette.border, usage: "Subtle borders." },
] as const;
