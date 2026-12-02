/**
 * NEVIO brand tokens. Hex values here are the source of truth.
 * `app/globals.css` must carry the same literals. `lib/brand/tokens.test.ts` checks that.
 *
 * Contrast (D16): `#7B5CFF` is the brand violet, and button fills use `#6A4DFF`
 * so white label text clears WCAG AA. `#64748B` is the guideline slate, and
 * secondary text on cream uses `#5C6B80`.
 */
export const brandPalette = {
  brand500: "#7B5CFF",
  brand100: "#E9E3FF",
  brandAction: "#6A4DFF",
  brandActionHover: "#5840E0",
  navy950: "#0B1220",
  navyHover: "#1C2640",
  sage500: "#10B981",
  sageInk: "#047857",
  coral500: "#F97373",
  coralInk: "#9F2D2D",
  cream50: "#F8F6F2",
  white: "#FFFFFF",
  slate500: "#64748B",
  muted: "#5C6B80",
  border: "#E7E5EF",
  focusOnDark: "#E4D8FF",
} as const;

export const brandRadii = {
  card: "16px",
  control: "10px",
  pill: "999px",
} as const;

export const brandShadows = {
  card: "0 8px 28px rgba(11, 18, 32, 0.06)",
  popover: "0 12px 36px rgba(11, 18, 32, 0.12)",
} as const;

export const brandType = {
  family: "Inter",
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
  { token: "brand-action", hex: brandPalette.brandAction, usage: "Small violet text and progress marks. Darkened for contrast. No longer the button fill." },
  { token: "brand-100", hex: brandPalette.brand100, usage: "Soft violet surfaces." },
  { token: "navy-950", hex: brandPalette.navy950, usage: "Primary text and dark surfaces." },
  { token: "sage-500", hex: brandPalette.sage500, usage: "Positive marker, and the fill of action buttons since December 2026." },
  { token: "sage-ink", hex: brandPalette.sageInk, usage: "Positive text and icons on light surfaces." },
  { token: "coral-500", hex: brandPalette.coral500, usage: "Attention marker. Not a general accent." },
  { token: "coral-ink", hex: brandPalette.coralInk, usage: "Warning text and destructive button fill." },
  { token: "cream-50", hex: brandPalette.cream50, usage: "Application background. Cards stay white." },
  { token: "white", hex: brandPalette.white, usage: "Card and input surfaces." },
  { token: "slate-500", hex: brandPalette.slate500, usage: "Guideline secondary color. Not used for small text on cream." },
  { token: "muted", hex: brandPalette.muted, usage: "Secondary text on cream and white." },
  { token: "border", hex: brandPalette.border, usage: "Subtle borders." },
] as const;
