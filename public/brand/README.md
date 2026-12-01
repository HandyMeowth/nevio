# Brand assets

Production files live in this folder. The brand board is a reference only. Do not crop it into a logo, favicon, or mascot.

## Ready

- `logo/nevio-symbol.svg` — one-color geometric N
- `favicon/favicon.svg` — same N, white on a violet tile
- `favicon/favicon-32.png`, `favicon/favicon-16.png`, `favicon/apple-touch-icon.png` — rasterized from that SVG
- `favicon/site.webmanifest`
- `app/icon.svg` — same tile as the favicon, for the Next.js icon convention

Regenerate the PNG files with `node scripts/rasterize-brand-icons.mjs`.

## Interim

These files exist so the export slots are not empty. The wordmark is live Inter text, not outlined paths. Replace them before using the files outside the app.

- `logo/nevio-wordmark.svg`
- `logo/nevio-logo-primary.svg` — violet N, navy wordmark
- `logo/nevio-logo-dark.svg` — navy N and wordmark, for light backgrounds
- `logo/nevio-logo-light.svg` — white N and wordmark, for dark backgrounds

The interface logo is the React component in `components/brand/Logo.tsx`, which draws the vector N and sets NEVIO in the loaded Inter font.

## Still needs production

`mascot/` lists the seven beaver files. No approved reference render is in this repository, so those PNGs are not created and no substitute animal is drawn.

- `nevio-beaver-master.png`
- `nevio-beaver-transparent.png`
- `nevio-beaver-confident.png`
- `nevio-beaver-thinking.png`
- `nevio-beaver-happy.png`
- `nevio-beaver-surprised.png`
- `nevio-beaver-helper.png`
