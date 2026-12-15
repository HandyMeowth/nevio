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
    code: string;
    manage: string;
    working: string;
    loadFailed: string;
    errors: { unavailable: string; save: string; reader: string };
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
      freeBody: "Bank imports with automatic sorting, tax estimates, your full income tax return, invoices with PDF, documents, the filing calendar, reminders and a read-only link for your gestor. No card.",
      paidName: "NEVIO",
      perMonth: "a month",
      perYear: "a year",
      beforeVat: "Prices before VAT",
      noCommitment: "No commitment",
      paidBody: "Everything in the free plan, plus the files ready to import on the AEAT site (Modelo 303 and 130, record books), automatic reading of invoices and receipts, invoices sent by email, and NEVIO AI. You can cancel whenever you want.",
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
      code: "Have a code?",
      manage: "Manage subscription",
      working: "Opening…",
      loadFailed: "The plan could not be read.",
      errors: {
        unavailable: "Billing is not available right now.",
        save: "The subscription could not be opened. Try again.",
        reader: "This code is unknown or has expired.",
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
      freeBody: "Importación bancaria con clasificación automática, estimaciones de impuestos, tu Renta completa, facturas con PDF, documentos, calendario de plazos, recordatorios y un enlace de solo lectura para tu gestor. Sin tarjeta.",
      paidName: "NEVIO",
      perMonth: "al mes",
      perYear: "al año",
      beforeVat: "Precios sin IVA",
      noCommitment: "Sin permanencia",
      paidBody: "Todo lo del plan gratuito, más los ficheros listos para importar en la Sede de la AEAT (modelos 303 y 130, libros registro), la lectura automática de facturas y tickets, el envío de facturas por email y NEVIO AI. Puedes cancelar cuando quieras.",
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
      code: "¿Tienes un código?",
      manage: "Gestionar la suscripción",
      working: "Abriendo…",
      loadFailed: "No se ha podido leer el plan.",
      errors: {
        unavailable: "El pago no está disponible ahora mismo.",
        save: "No se ha podido abrir la suscripción. Inténtalo de nuevo.",
        reader: "Este código no existe o ha caducado.",
      },
    },
  },
};
