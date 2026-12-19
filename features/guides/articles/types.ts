import type { Guide } from "@/features/guides/guides";

/** The families an article belongs to, in the order the guides page lists them. */
export const articleCategories = ["start", "filing", "saving", "news", "living", "moving"] as const;
export type ArticleCategory = (typeof articleCategories)[number];

/**
 * An article: the same shape as a guide, written once in English (decided 4 December 2026 by the owner).
 * Unlike a guide, its figures are not read from the rule registry, so every figure must sit next to
 * an official source in `sources`, and `checkedOn` is the day those sources were read.
 */
export type Article = Guide & {
  category: ArticleCategory;
  language: "en";
  /** An interactive block shown after the intro. */
  widget?: "beckham-check";
};
