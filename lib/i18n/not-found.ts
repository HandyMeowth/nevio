import type { UiLocale } from "@/lib/i18n/locale";

export type NotFoundText = {
  code: string;
  title: string;
  body: string;
  home: string;
  calculators: string;
  guides: string;
  help: string;
};

/**
 * The page a visitor lands on from a dead link or a mistyped address. It talks to an autónomo,
 * not to a developer, and offers the three places worth going instead of only the home page.
 */
export const notFoundText: Record<UiLocale, NotFoundText> = {
  en: {
    code: "404",
    title: "This page does not exist",
    body: "The address may have changed, or the link that brought you here may be out of date. Here is where to carry on.",
    home: "Go to the home page",
    calculators: "Free calculators",
    guides: "Guides",
    help: "Help",
  },
  es: {
    code: "404",
    title: "Esta página no existe",
    body: "Puede que la dirección haya cambiado o que el enlace que te ha traído esté desactualizado. Desde aquí puedes seguir.",
    home: "Ir a la página de inicio",
    calculators: "Calculadoras gratuitas",
    guides: "Guías",
    help: "Ayuda",
  },
};
