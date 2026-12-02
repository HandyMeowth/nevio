export type AssetReadiness = "ready" | "interim" | "missing";

export type BrandAsset = {
  id: string;
  file: string;
  publicPath: string;
  readiness: AssetReadiness;
  note: string;
};

function asset(file: string, readiness: AssetReadiness, note: string): BrandAsset {
  return {
    id: file,
    file: `public/brand/${file}`,
    publicPath: `/brand/${file}`,
    readiness,
    note,
  };
}

export const logoAssets = [
  asset(
    "logo/nevio-symbol.svg",
    "ready",
    "One-color geometric N. No gradient, no embedded image.",
  ),
  asset(
    "logo/nevio-wordmark.svg",
    "interim",
    "NEVIO is live Inter text. Outlined letter paths are still required.",
  ),
  asset(
    "logo/nevio-logo-primary.svg",
    "interim",
    "Violet symbol plus navy wordmark. The wordmark is not outlined yet.",
  ),
  asset(
    "logo/nevio-logo-dark.svg",
    "interim",
    "Navy symbol and wordmark for light backgrounds. The wordmark is not outlined yet.",
  ),
  asset(
    "logo/nevio-logo-light.svg",
    "interim",
    "White symbol and wordmark for dark backgrounds. The wordmark is not outlined yet.",
  ),
] as const;

export const faviconAssets = [
  asset("favicon/favicon.svg", "ready", "Violet tile and white N. Same path as the symbol."),
  asset("favicon/favicon-32.png", "ready", "Rasterized from the SVG. Not cropped from a board."),
  asset("favicon/favicon-16.png", "ready", "Rasterized from the SVG for 16 × 16 px."),
  asset("favicon/apple-touch-icon.png", "ready", "180 × 180 raster of the same tile."),
  asset("favicon/site.webmanifest", "ready", "Name, theme color, and icon paths."),
] as const;

export const mascotPoses = [
  {
    id: "master",
    file: "nevio-beaver-master.png",
    label: "Master",
    placement: "Approved character reference. Not placed in the interface.",
  },
  {
    id: "transparent",
    file: "nevio-beaver-transparent.png",
    label: "Transparent",
    placement: "Cut-out of the same character for production poses.",
  },
  {
    id: "confident",
    file: "nevio-beaver-confident.png",
    label: "Confident",
    placement: "Default pose. Brand and marketing, used sparingly.",
  },
  {
    id: "thinking",
    file: "nevio-beaver-thinking.png",
    label: "Thinking",
    placement: "Explanations and analysis.",
  },
  {
    id: "happy",
    file: "nevio-beaver-happy.png",
    label: "Happy",
    placement: "Completed tasks and positive milestones.",
  },
  {
    id: "surprised",
    file: "nevio-beaver-surprised.png",
    label: "Surprised",
    placement: "Unexpected activity or an important alert. Use sparingly.",
  },
  {
    id: "helper",
    file: "nevio-beaver-helper.png",
    label: "Helper",
    placement: "Empty states that point to one next step.",
  },
] as const;

export type MascotPoseId = (typeof mascotPoses)[number]["id"];

export const mascotAssets: BrandAsset[] = mascotPoses.map((pose) =>
  pose.id === "confident"
    ? asset(
        `mascot/${pose.file}`,
        "interim",
        `${pose.label}. ${pose.placement} Cut out of the approved hero render in docs/brand-reference. A dedicated transparent render should replace it.`,
      )
    : asset(
        `mascot/${pose.file}`,
        "missing",
        `${pose.label}. ${pose.placement} No separate render exists yet, so this file is not invented.`,
      ),
);

export const brandAssets: readonly BrandAsset[] = [...logoAssets, ...faviconAssets, ...mascotAssets];

export function mascotPose(id: MascotPoseId) {
  const pose = mascotPoses.find((item) => item.id === id);
  if (!pose) {
    throw new Error(`Unknown mascot pose: ${id}`);
  }
  return pose;
}
