import type { UiLocale } from "@/lib/i18n/locale";

export type BillingText = {
  page: {
    eyebrow: string;
    title: string;
    intro: string;
    freeName: string;
    freePrice: string;
    freeBody: string;
    paidName: string;
    perMonth: string;
    perYear: string;
    beforeVat: string;
    noCommitment: string;
    paidBody: string;
    cta: string;
    home: string;
  };
  settings: {
    title: string;
    current: (plan: string) => string;
    free: string;
    paid: string;
    renews: (date: string) => string;
    ends: (date: string) => string;
    note: (monthly: string, yearly: string) => string;
    subscribeMonthly: string;
    subscribeYearly: string;
    manage: string;
    working: string;
    loadFailed: string;
    errors: { unavailable: string; save: string };
  };
};

export const billingText: Record<UiLocale, BillingText> = {
  en: {
    page: {
      eyebrow: "Pricing",
      title: "Pricing",
      intro: "One paid plan, with no commitment. Prices are before VAT.",
      freeName: "Free",
      freePrice: "0 EUR",
      freeBody: "Estimates, invoices, documents and the filing calendar. No card.",
      paidName: "NEVIO",
      perMonth: "a month",
      perYear: "a year",
      beforeVat: "Prices before VAT",
      noCommitment: "No commitment",
      paidBody: "The same tools. You can cancel whenever you want.",
      cta: "Create an account",
      home: "Home",
    },
    settings: {
      title: "Plan",
      current: (plan) => `Current plan: ${plan}.`,
      free: "Free",
      paid: "NEVIO",
      renews: (date) => `Renews on ${date}.`,
      ends: (date) => `Ends on ${date}.`,
      note: (monthly, yearly) => `${monthly} a month or ${yearly} a year, before VAT. No commitment.`,
      subscribeMonthly: "Subscribe monthly",
      subscribeYearly: "Subscribe yearly",
      manage: "Manage subscription",
      working: "Opening…",
      loadFailed: "The plan could not be read.",
      errors: {
        unavailable: "Billing is not available right now.",
        save: "The subscription could not be opened. Try again.",
      },
    },
  },
  es: {
    page: {
      eyebrow: "Precios",
      title: "Precios",
      intro: "Un plan de pago, sin permanencia. Los precios son sin IVA.",
      freeName: "Gratis",
      freePrice: "0 EUR",
      freeBody: "Estimaciones, facturas, documentos y el calendario de plazos. Sin tarjeta.",
      paidName: "NEVIO",
      perMonth: "al mes",
      perYear: "al año",
      beforeVat: "Precios sin IVA",
      noCommitment: "Sin permanencia",
      paidBody: "Las mismas herramientas. Puedes cancelar cuando quieras.",
      cta: "Crear una cuenta",
      home: "Inicio",
    },
    settings: {
      title: "Plan",
      current: (plan) => `Plan actual: ${plan}.`,
      free: "Gratis",
      paid: "NEVIO",
      renews: (date) => `Se renueva el ${date}.`,
      ends: (date) => `Termina el ${date}.`,
      note: (monthly, yearly) => `${monthly} al mes o ${yearly} al año, sin IVA. Sin permanencia.`,
      subscribeMonthly: "Suscribirme al mes",
      subscribeYearly: "Suscribirme al año",
      manage: "Gestionar la suscripción",
      working: "Abriendo…",
      loadFailed: "No se ha podido leer el plan.",
      errors: {
        unavailable: "El pago no está disponible ahora mismo.",
        save: "No se ha podido abrir la suscripción. Inténtalo de nuevo.",
      },
    },
  },
};
