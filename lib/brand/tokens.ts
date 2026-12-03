/**
 * NEVIO brand tokens. Hex values here are the source of truth.
 * `app/globals.css` must carry the same literals. `lib/brand/tokens.test.ts` checks that.
 *
 * Contrast (D16): `#7B5CFF` is the brand violet, and button fills use `#6938E8`
 * so white label text clears WCAG AA. `#64748B` is the guideline slate, and
 * secondary text on cream uses `#655F80`.
 */
export const brandPalette = {
  brand500: "#7B5CFF",
  brand100: "#E9E3FF",
  brandAction: "#6938E8",
  brandActionHover: "#4D22C7",
  navy950: "#17152F",
  navyHover: "#2A2752",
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
  indigo900: "#1E1C3D",
} as const;

export const brandRadii = {
  card: "16px",
  control: "10px",
  pill: "999px",
} as const;

export const brandShadows = {
  card: "0 10px 30px rgba(77, 34, 199, 0.08)",
  popover: "0 14px 40px rgba(77, 34, 199, 0.16)",
} as const;

export const brandType = {
  family: "Plus Jakarta Sans",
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
