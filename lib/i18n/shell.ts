import type { UiLocale } from "@/lib/i18n/locale";
import type { ProductModuleId } from "@/lib/modules";

export type ShellText = {
  modules: Record<ProductModuleId, string>;
  later: string;
  signOut: string;
  banner: string;
  deletion: (date: string) => string;
  keepAccount: string;
  saving: string;
};

export const shellText: Record<UiLocale, ShellText> = {
  en: {
    modules: {
      overview: "Overview",
      activity: "Activity",
      transactions: "Transactions",
      documents: "Documents",
      invoices: "Invoices",
      taxes: "Taxes",
      "social-security": "Social Security",
      retirement: "Retirement",
      savings: "Savings",
      calendar: "Calendar",
      copilot: "NEVIO AI",
      settings: "Settings",
    },
    later: "Later",
    signOut: "Sign out",
    banner:
      "Your profile is stored on your account. Tax and social security figures are estimates, not official returns. NEVIO files nothing and does not connect to your bank.",
    deletion: (date) => `Your account will be deleted on ${date}. You can keep using NEVIO until then.`,
    keepAccount: "Keep my account",
    saving: "Saving…",
  },
  es: {
    modules: {
      overview: "Resumen",
      activity: "Actividad",
      transactions: "Movimientos",
      documents: "Documentos",
      invoices: "Facturas",
      taxes: "Impuestos",
      "social-security": "Seguridad Social",
      retirement: "Jubilación",
      savings: "Ahorros",
      calendar: "Calendario",
      copilot: "NEVIO AI",
      settings: "Ajustes",
    },
    later: "Más adelante",
    signOut: "Cerrar sesión",
    banner:
      "Tu perfil está guardado en tu cuenta. Las cifras de impuestos y de Seguridad Social son estimaciones, no declaraciones oficiales. NEVIO no presenta nada y no se conecta a tu banco.",
    deletion: (date) => `Tu cuenta se eliminará el ${date}. Puedes seguir usando NEVIO hasta entonces.`,
    keepAccount: "Conservar mi cuenta",
    saving: "Guardando…",
  },
};
