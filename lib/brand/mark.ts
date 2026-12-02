/**
 * The NEVIO ribbon: a flowing N drawn as one thick rounded stroke, as on the approved brand board.
 * It is a vector redraw, not a crop of the board. Every logo file, the favicon and the in-app
 * mark share this path.
 */
export const nevioMarkPath = "M6.25 19.9L13.2 12.1L18.8 19.9L25.75 12.1";

/** The middle stroke, shaded where it passes under the last one. */
export const nevioMarkFoldPath = "M13.2 12.1L18.8 19.9";

/** The last stroke, drawn again on top of the fold. */
export const nevioMarkRisePath = "M18.8 19.9L25.75 12.1";

export const nevioMarkStrokeWidth = 6.5;

/** Square box, for tiles and the favicon. */
export const nevioMarkViewBox = "0 0 32 32";

/** Tight box around the ribbon, for the lockup beside the wordmark. */
export const nevioMarkTightViewBox = "2.5 8.35 27 15.3";
export const nevioMarkTightRatio = 27 / 15.3;
