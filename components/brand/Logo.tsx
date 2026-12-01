import { nevioMarkPath, nevioMarkViewBox } from "@/lib/brand/mark";

export type LogoVariant = "primary" | "dark" | "light";
export type LogoPresentation = "lockup" | "symbol" | "wordmark";

const fills = {
  primary: { mark: "var(--brand)", word: "var(--navy)" },
  dark: { mark: "var(--navy)", word: "var(--navy)" },
  light: { mark: "#FFFFFF", word: "#FFFFFF" },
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

  return (
    <span className="inline-flex items-center gap-2.5">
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
          <path d={nevioMarkPath} fill={color.mark} />
        </svg>
      ) : null}
      {showWord ? (
        <span className="flex flex-col leading-none">
          <span
            className="font-sans text-lg font-extrabold uppercase tracking-tight"
            style={{ color: color.word }}
          >
            NEVIO
          </span>
          {tagline ? <span className="mt-1 text-xs font-medium text-muted">A Stackedge product</span> : null}
        </span>
      ) : null}
    </span>
  );
}
