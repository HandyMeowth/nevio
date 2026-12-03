/**
 * The NEVIO mark of Direction D: a rounded speech bubble holding a rising N line.
 * The paths are those of the brand kit. Every logo file, the favicon and the in-app mark share them.
 */
export const nevioMarkPath =
  "M40 25 Q40 12 55 12 H215 Q242 12 242 39 V173 Q242 200 215 200 H91 L39 243 Q29 251 29 235 V200 Q14 193 14 174 V40 Q14 25 40 25Z";

/** The N line drawn inside the bubble. */
export const nevioMarkLinePath = "M65 145 L103 77 Q109 66 119 75 L145 106 Q151 113 158 104 L190 57";

export const nevioMarkLineWidth = 20;

export const nevioMarkViewBox = "0 0 256 256";

/** The gradient of the bubble, from its top left to its bottom right. */
export const nevioMarkGradient = [
  { offset: 0, color: "#A78BFA" },
  { offset: 0.52, color: "#6A3FF2" },
  { offset: 1, color: "#5125D8" },
] as const;
