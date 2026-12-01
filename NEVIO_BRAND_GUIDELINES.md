# NEVIO --- Brand Guidelines

**Version:** 1.0\
**Status:** Creative direction approved for implementation\
**Brand:** NEVIO\
**Parent brand:** Stackedge.ai\
**Mascot:** The beaver

> **Your financial life, under control.**\
> Votre copilote financier et fiscal.

------------------------------------------------------------------------

## 1. Brand essence

NEVIO is a European financial, tax and administrative copilot. The brand
should feel:

-   Trustworthy without looking like a bank.
-   Intelligent without feeling cold.
-   Premium without being intimidating.
-   Friendly without looking childish.
-   Modern and digital, with a recognizable character.

### Brand personality

**The beaver:** organized, resourceful, careful, reassuring and
forward-looking.

The beaver represents preparation, construction, protection and
consistency. It is the product's guide and recognizable character---not
a substitute for clear financial information.

### Brand voice

-   Clear and direct.
-   Calm and reassuring.
-   Practical rather than promotional.
-   Explain technical or tax concepts in plain language.
-   Never overpromise certainty on tax, legal or financial matters.

### Recommended messaging

Primary: - **Your financial life, under control.**

French: - **Votre copilote financier et fiscal.** - **Pilotez vos
revenus, vos impôts, vos cotisations et votre trésorerie, en toute
simplicité.**

Alternative short product line: - **One clear view of your finances.**

Avoid claims such as "guaranteed tax savings", "100% accurate tax
advice" or "automatic compliance" unless specifically substantiated.

------------------------------------------------------------------------

## 2. Logo system

### Primary wordmark

-   Wordmark: `NEVIO`
-   Typeface direction: geometric/neo-grotesk sans serif, bold or
    extra-bold.
-   Letter spacing: slightly tight, not condensed.
-   Case: uppercase.
-   Color: midnight navy on light backgrounds; white on dark
    backgrounds.
-   Symbol: abstract flowing "N" mark in the brand violet.

### Symbol

Use a simple, recognizable abstract N/ribbon mark.

Requirements: - Readable at 16 × 16 px. - Works in one color. - Works on
light and dark backgrounds. - No fine details, gradients or tiny gaps
that disappear at favicon size. - Must be redrawn as a clean vector
asset before production.

### Required logo exports

Create these as separate files:

``` text
public/brand/
├── logo/
│   ├── nevio-logo-primary.svg
│   ├── nevio-logo-dark.svg
│   ├── nevio-logo-light.svg
│   ├── nevio-symbol.svg
│   └── nevio-wordmark.svg
├── favicon/
│   ├── favicon.svg
│   ├── favicon-32.png
│   ├── favicon-16.png
│   ├── apple-touch-icon.png
│   └── site.webmanifest
└── mascot/
    ├── nevio-beaver-master.png
    ├── nevio-beaver-transparent.png
    ├── nevio-beaver-confident.png
    ├── nevio-beaver-thinking.png
    ├── nevio-beaver-happy.png
    ├── nevio-beaver-surprised.png
    └── nevio-beaver-helper.png
```

Do not use a screenshot of the brand board as the actual logo or
favicon. Redraw the mark as SVG and export individual assets.

------------------------------------------------------------------------

## 3. Color system

Core palette:

  -----------------------------------------------------------------------
  Token                   Hex                     Usage
  ----------------------- ----------------------- -----------------------
  `brand-500`             `#7B5CFF`               Primary brand violet

  `brand-100`             `#E9E3FF`               Soft violet surfaces

  `navy-950`              `#0B1220`               Primary text and dark
                                                  surfaces

  `sage-500`              `#10B981`               Positive/confirmed
                                                  states

  `coral-500`             `#F97373`               Attention and
                                                  destructive states,
                                                  sparingly

  `cream-50`              `#F8F6F2`               Warm application
                                                  background

  `white`                 `#FFFFFF`               Main card surfaces

  `slate-500`             `#64748B`               Secondary text

  `border`                `#E7E5EF`               Subtle borders
  -----------------------------------------------------------------------

### Usage rules

-   Violet is the primary action and brand color.
-   Navy is the main text color.
-   Sage is reserved for positive or confirmed states.
-   Coral is reserved for warnings or destructive actions; do not use it
    as a general accent.
-   Cream is a background tone, not a replacement for white cards.
-   Always check text contrast. Do not use pale violet for small text on
    white.

### Suggested CSS tokens

``` css
:root {
  --color-brand: #7B5CFF;
  --color-brand-soft: #E9E3FF;
  --color-navy: #0B1220;
  --color-sage: #10B981;
  --color-coral: #F97373;
  --color-cream: #F8F6F2;
  --color-surface: #FFFFFF;
  --color-muted: #64748B;
  --color-border: #E7E5EF;
}
```

Use semantic tokens for foreground, background, border, success, warning
and destructive states. Do not scatter raw hex values through
components.

------------------------------------------------------------------------

## 4. Typography

Primary recommendation: **Inter**. Geist is an acceptable alternative if
it is already the repository's chosen typeface.

Hierarchy:

-   Display: bold, short headings.
-   H1: semibold/bold.
-   H2/H3: semibold.
-   Body: regular, highly readable.
-   Labels and metadata: medium, smaller but not excessively small.
-   Numeric financial values: tabular numerals where possible.

Rules: - Prefer sentence case for interface headings. - Avoid excessive
uppercase labels. - Use consistent line heights. - Financial figures
must remain legible and aligned. - Do not use more than two type
families.

------------------------------------------------------------------------

## 5. Beaver mascot

### Character identity

A friendly, confident beaver with:

-   Warm caramel/brown fur.
-   Cream muzzle and belly.
-   Large expressive brown eyes.
-   Recognizable beaver tail and front teeth.
-   Purple hoodie with a small NEVIO symbol.
-   Rounded, polished 3D proportions.
-   Soft studio lighting and subtle shadows.

### Personality

The beaver is: - Helpful, not bossy. - Smart, not smug. - Calm, not
overly excited. - Friendly, not childish. - Confident, not authoritative
about uncertain matters.

### Approved expression set

1.  **Confident** --- arms crossed; default brand pose.
2.  **Thinking** --- thoughtful expression; explanations and analysis.
3.  **Happy** --- positive milestones and completed tasks.
4.  **Surprised** --- unexpected activity or important alert; use
    sparingly.
5.  **Helper** --- pointing or presenting a useful next step.

### Usage rules

-   Preserve the same face, proportions, fur color and hoodie across
    poses.
-   Do not change species or turn the character into a generic rodent.
-   Do not add a tie, suit or financial clichés.
-   Do not place the mascot beside every metric.
-   Use the mascot to clarify, guide or humanize---not decorate every
    screen.
-   Keep critical warnings and financial values visually more prominent
    than the mascot.

### Asset production note

The approved concept image is a visual reference only. Create individual
transparent-background renders for production. Generate consistent poses
from the same reference character and inspect them for character
consistency.

------------------------------------------------------------------------

## 6. Iconography and illustration

### UI icons

Use Lucide icons consistently: - 1.75--2 px stroke. - Rounded line caps
where supported. - Consistent size and alignment. - Violet for
selected/brand actions. - Navy or muted slate for neutral actions.

Suggested domain metaphors: - Overview: layout/dashboard - Activity:
chart/line-chart - Taxes: landmark/file-text - Documents: files/folder -
Calendar: calendar-days - Forecasts: trending-up - AI copilot: sparkles

Do not create a separate icon style for every module.

### Product illustrations

Use a consistent soft 3D style: - Violet/lavender environment. - Cream
and white surfaces. - Navy details. - Soft shadows. - Simple
compositions. - No excessive gradients or visual clutter.

------------------------------------------------------------------------

## 7. UI design tokens

Suggested foundations:

``` css
:root {
  --radius-card: 16px;
  --radius-control: 10px;
  --radius-pill: 999px;
  --shadow-card: 0 8px 28px rgba(11, 18, 32, 0.06);
  --shadow-popover: 0 12px 36px rgba(11, 18, 32, 0.12);
}
```

### Components

-   Buttons: primary violet, secondary outlined, tertiary ghost.
-   Cards: white surface, subtle border, restrained shadow.
-   Inputs: clear focus ring and visible validation.
-   Tables: compact but readable, aligned numeric columns.
-   Charts: simple, legible and accessible; do not rely on color alone.
-   Badges: semantic status only; avoid decorative badge overload.
-   Empty states: short explanation and one useful action, optionally
    supported by the beaver.

### Data visualization

-   Prioritize legibility and comparison.
-   Use consistent units and date ranges.
-   Label estimates clearly.
-   Use tooltips for detailed values.
-   Never imply a forecast is an actual result.
-   Ensure positive/negative meaning is not conveyed by color alone.

------------------------------------------------------------------------

## 8. Product naming and parent-brand relationship

Use:

**NEVIO**\
*A Stackedge product*

Stackedge.ai should appear in appropriate marketing and product-about
contexts. NEVIO should remain the dominant product brand inside the
application.

Do not force the Stackedge logo into every screen.

------------------------------------------------------------------------

## 9. Brand application checklist

Before shipping a screen or asset, verify:

-   [ ] Correct NEVIO wordmark and symbol
-   [ ] Correct violet/navy/cream palette
-   [ ] Typography is consistent
-   [ ] Mascot character is consistent with the approved beaver
-   [ ] UI remains professional and not overly playful
-   [ ] Financial information is more prominent than decoration
-   [ ] Contrast and accessibility are checked
-   [ ] Mobile layout has been reviewed
-   [ ] No generated image is being used as a substitute for editable
    SVG UI assets
-   [ ] No unsupported tax/financial promise appears in the copy

------------------------------------------------------------------------

## 10. Implementation instructions for Cursor

1.  Inspect the existing repository before modifying files.
2.  Create a centralized theme/token file and use semantic design
    tokens.
3.  Set up typography globally.
4.  Create reusable logo and mascot components that reference individual
    asset files.
5.  Do not recreate the mascot with CSS or substitute another animal.
6.  Do not use the full brand board as an application background or
    logo.
7.  Keep all brand assets under `public/brand/`.
8.  Use SVG for logos and icons; use transparent PNG/WebP for rendered
    mascot artwork.
9.  Ensure dark and light logo variants are available.
10. Build a small internal brand preview page or component gallery to
    inspect all variants.
11. Do not change product architecture or add unrelated dependencies as
    part of brand implementation.

### Acceptance criteria

-   The logo is crisp at small and large sizes.
-   The favicon is recognizable at 16 × 16 px.
-   The mascot is visually consistent across approved poses.
-   Colors are centralized and reusable.
-   Typography is loaded correctly and consistently.
-   Buttons, cards, inputs, tables and badges follow the design system.
-   The application remains responsive and accessible.
-   The production build passes.

------------------------------------------------------------------------

**NEVIO --- Your financial life, under control.**\
**A Stackedge product.**
