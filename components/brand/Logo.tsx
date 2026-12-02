import {
  nevioMarkFoldPath,
  nevioMarkPath,
  nevioMarkRisePath,
  nevioMarkStrokeWidth,
  nevioMarkTightRatio,
  nevioMarkTightViewBox,
} from "@/lib/brand/mark";

export type LogoVariant = "primary" | "dark" | "light";
export type LogoPresentation = "lockup" | "symbol" | "wordmark";

const fills = {
  primary: { mark: "var(--brand-action)", fold: "#3c1aa8", word: "var(--navy)" },
  dark: { mark: "var(--navy)", fold: "#000000", word: "var(--navy)" },
  light: { mark: "#FFFFFF", fold: "#cfc4ff", word: "#FFFFFF" },
} as const;

const wordSizes = {
  16: "text-sm",
  24: "text-lg",
  32: "text-2xl",
  40: "text-3xl",
  64: "text-5xl sm:text-6xl",
} as const;

export function Logo({
  variant = "primary",
  presentation = "lockup",
  markSize = 32,
  tagline = false,
}: {
  variant?: LogoVariant;
  presentation?: LogoPresentation;
  markSize?: 16 | 24 | 32 | 40 | 64;
  tagline?: boolean;
}) {
  const color = fills[variant];
  const showMark = presentation !== "wordmark";
  const showWord = presentation !== "symbol";
  const height = Math.round(markSize * 0.62);
  const width = Math.round(height * nevioMarkTightRatio);
  const gradientId = `nevio-fold-${variant}`;
  const stroke = { fill: "none", strokeWidth: nevioMarkStrokeWidth, strokeLinecap: "round", strokeLinejoin: "round" } as const;

  return (
    <span className="inline-flex items-center gap-[0.45em]">
      {showMark ? (
        <svg
          viewBox={nevioMarkTightViewBox}
          width={width}
          height={height}
          aria-hidden={showWord ? true : undefined}
          role={showWord ? undefined : "img"}
          aria-label={showWord ? undefined : "NEVIO"}
          className="shrink-0"
        >
          <defs>
            <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1="13.2" y1="12.1" x2="18.8" y2="19.9">
              <stop offset="0.25" stopColor={color.fold} stopOpacity="0" />
              <stop offset="1" stopColor={color.fold} stopOpacity="0.55" />
            </linearGradient>
          </defs>
          <path d={nevioMarkPath} stroke={color.mark} {...stroke} />
          <path d={nevioMarkFoldPath} stroke={`url(#${gradientId})`} {...stroke} />
          <path d={nevioMarkRisePath} stroke={color.mark} {...stroke} />
        </svg>
      ) : null}
      {showWord ? (
        <span className="flex flex-col leading-none">
          <span className={`font-sans font-extrabold uppercase tracking-tight ${wordSizes[markSize]}`} style={{ color: color.word }}>
            NEVIO
          </span>
          {tagline ? <span className="mt-1 text-xs font-medium text-muted">A Stackedge product</span> : null}
        </span>
      ) : null}
    </span>
  );
}
