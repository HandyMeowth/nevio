// Copies the favicon bitmaps from the Direction D brand kit into public/brand/favicon.
// The kit is the source of the bitmaps since D27: the mark is a filled bubble with a gradient,
// which the earlier stroke rasteriser could not draw. Run from the repository root:
//   node scripts/rasterize-brand-icons.mjs
// The kit folder is not committed. Without it the script stops and changes nothing.
import { copyFileSync, existsSync } from "node:fs";

// The bubble of the mark, as in lib/brand/mark.ts. A test checks that both stay the same.
export const MARK_PATH =
  "M40 25 Q40 12 55 12 H215 Q242 12 242 39 V173 Q242 200 215 200 H91 L39 243 Q29 251 29 235 V200 Q14 193 14 174 V40 Q14 25 40 25Z";

const kit = "NEVIO_DIRECTION_D_BRAND_KIT/02_APP_ICONS";
const files = [
  ["nevio-app-16.png", "public/brand/favicon/favicon-16.png"],
  ["nevio-app-32.png", "public/brand/favicon/favicon-32.png"],
  ["nevio-app-180.png", "public/brand/favicon/apple-touch-icon.png"],
];

if (!existsSync(kit)) {
  console.error(`Brand kit not found at ${kit}. Nothing was changed.`);
  process.exit(1);
}
for (const [source, target] of files) {
  copyFileSync(`${kit}/${source}`, target);
  console.log(`${target} <- ${source}`);
}
