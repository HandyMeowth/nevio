import type { UiLocale } from "@/lib/i18n/locale";

export type FooterText = {
  tagline: string;
  maker: string;
  productTitle: string;
  demo: string;
  news: string;
  calculators: string;
  guides: string;
  prices: string;
  trustTitle: string;
  rules: string;
  help: string;
  contact: string;
  legalTitle: string;
  disclaimer: string;
  countries: string;
  countriesAsk: string;
};

export const footerText: Record<UiLocale, FooterText> = {
  en: {
    tagline: "Your self-employed taxes in Spain, ready to file.",
    maker: "A Stackedge product.",
    productTitle: "Product",
    demo: "Demo",
    news: "News",
    calculators: "Free calculators",
    guides: "Guides",
    prices: "Prices",
    trustTitle: "Transparency",
    rules: "The rules behind every figure",
    help: "Help",
    contact: "Contact",
    legalTitle: "Legal",
    disclaimer: "Figures are estimates. NEVIO gives no legal, tax or investment advice: check with your asesor before you file.",
    countries: "Today, Spain. Portugal, France and Italy are being studied.",
    countriesAsk: "Tell us your country",
  },
  es: {
    tagline: "Tus impuestos de autónomo en España, listos para presentar.",
    maker: "Un producto de Stackedge.",
    productTitle: "Producto",
    demo: "Demo",
    news: "Novedades",
    calculators: "Calculadoras gratuitas",
    guides: "Guías",
    prices: "Precios",
    trustTitle: "Transparencia",
    rules: "Las reglas de cada cifra",
    help: "Ayuda",
    contact: "Contacto",
    legalTitle: "Legal",
    disclaimer: "Las cifras son estimaciones. NEVIO no ofrece asesoramiento legal, fiscal ni de inversión: consulta a tu asesor antes de presentar.",
    countries: "Hoy, España. Portugal, Francia e Italia, en estudio.",
    countriesAsk: "Dinos tu país",
  },
};
