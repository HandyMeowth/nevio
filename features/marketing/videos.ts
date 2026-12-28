import type { UiLocale } from "@/lib/i18n/locale";
import { siteUrl } from "@/lib/site";

/**
 * The product videos, served from /public/videos rather than YouTube: the
 * Stackedge channel cannot be reached for now (decision of 9 December 2026).
 * One thumbnail per video, the same in both languages.
 */
export type ProductVideo = {
  src: string;
  poster: string;
  /** mm:ss, shown under the player. */
  duration: string;
  /** ISO 8601, for schema.org. */
  durationIso: string;
  /** When the film was published, if later than the first three. */
  uploadDate?: string;
};

const uploadDate = "2026-12-09";

/** `ways`: three ways to file (yourself, Ayuda T Pymes, your own gestor), filmed on the demo on 28 December 2026. */
export const productVideos: Record<UiLocale, { day: ProductVideo; demo: ProductVideo; spotlight: ProductVideo; ways: ProductVideo }> = {
  es: {
    day: { src: "/videos/nevio-dia-ana-es.mp4", poster: "/videos/nevio-dia-ana.jpg", duration: "2:39", durationIso: "PT2M39S" },
    demo: { src: "/videos/nevio-demo-es.mp4", poster: "/videos/nevio-demo.jpg", duration: "2:03", durationIso: "PT2M3S" },
    spotlight: { src: "/videos/nevio-spotlight-es.mp4", poster: "/videos/nevio-spotlight.jpg", duration: "0:35", durationIso: "PT35S" },
    ways: { src: "/videos/nevio-tres-maneras-es.mp4", poster: "/videos/nevio-tres-maneras.jpg", duration: "0:54", durationIso: "PT54S", uploadDate: "2026-12-28" },
  },
  en: {
    day: { src: "/videos/nevio-dia-ana-en.mp4", poster: "/videos/nevio-dia-ana.jpg", duration: "2:49", durationIso: "PT2M49S" },
    demo: { src: "/videos/nevio-demo-en.mp4", poster: "/videos/nevio-demo.jpg", duration: "2:03", durationIso: "PT2M3S" },
    spotlight: { src: "/videos/nevio-spotlight-en.mp4", poster: "/videos/nevio-spotlight.jpg", duration: "0:35", durationIso: "PT35S" },
    ways: { src: "/videos/nevio-tres-maneras-en.mp4", poster: "/videos/nevio-tres-maneras.jpg", duration: "0:52", durationIso: "PT52S", uploadDate: "2026-12-28" },
  },
};

/** A schema.org VideoObject for a film of the home page. No transcript, by decision. */
export function videoObject(video: ProductVideo, name: string, description: string, locale: UiLocale) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name,
    description,
    thumbnailUrl: `${siteUrl}${video.poster}`,
    contentUrl: `${siteUrl}${video.src}`,
    uploadDate: video.uploadDate ?? uploadDate,
    duration: video.durationIso,
    inLanguage: locale,
  };
}
