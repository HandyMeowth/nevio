import type { UiLocale } from "@/lib/i18n/locale";

export const profileCardText: Record<UiLocale, { language: string; languages: Record<string, string>; country: string; timezone: string; currency: string; activity: string; edit: string; professional: string }> = {
  en: {
    language: "Language",
    languages: { es: "Español", en: "English", fr: "Français" },
    country: "Country",
    timezone: "Time zone",
    currency: "Currency",
    activity: "Activity",
    edit: "Edit profile",
    professional: "Professional details",
  },
  es: {
    language: "Idioma",
    languages: { es: "Español", en: "English", fr: "Français" },
    country: "País",
    timezone: "Zona horaria",
    currency: "Moneda",
    activity: "Actividad",
    edit: "Editar el perfil",
    professional: "Datos profesionales",
  },
};
