import { nevioMarkGradient, nevioMarkLinePath, nevioMarkLineWidth, nevioMarkPath, nevioMarkViewBox } from "@/lib/brand/mark";

export type LogoVariant = "primary" | "dark" | "light";
export type LogoPresentation = "lockup" | "symbol" | "wordmark";

/** primary: on light surfaces. light: on dark surfaces. dark: one colour, for print and stamps. */
const fills = {
  primary: { bubble: "gradient", line: "#FFFFFF", word: "var(--navy)" },
  dark: { bubble: "var(--navy)", line: "#FFFFFF", word: "var(--navy)" },
  light: { bubble: "gradient", line: "#FFFFFF", word: "#FFFFFF" },
} as const;

const wordSizes = {
  16: "text-base",
  24: "text-xl",
  32: "text-[1.7rem]",
  40: "text-4xl",
  64: "text-6xl sm:text-7xl",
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
  const gradientId = `nevio-bubble-${variant}-${markSize}`;

  return (
    <span className="inline-flex items-center gap-[0.4em]">
      {showMark ? (
        <svg
          viewBox={nevioMarkViewBox}
          width={markSize}
          height={markSize}
          aria-hidden={showWord ? true : undefined}
          role={showWord ? undefined : "img"}
          aria-label={showWord ? undefined : "NEVIO"}
          className="shrink-0"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
              {nevioMarkGradient.map((stop) => (
                <stop key={stop.offset} offset={stop.offset} stopColor={stop.color} />
              ))}
            </linearGradient>
          </defs>
          <path d={nevioMarkPath} fill={color.bubble === "gradient" ? `url(#${gradientId})` : color.bubble} />
          <path d={nevioMarkLinePath} fill="none" stroke={color.line} strokeWidth={nevioMarkLineWidth} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
      {showWord ? (
        <span className="flex flex-col leading-none">
          <span className={`font-display font-bold lowercase tracking-[-0.05em] ${wordSizes[markSize]}`} style={{ color: color.word }}>
            nevio
          </span>
          {tagline ? <span className="mt-1 text-xs font-medium text-muted">A Stackedge product</span> : null}
        </span>
      ) : null}
    </span>
  );
}
