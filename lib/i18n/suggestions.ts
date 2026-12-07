import type { UiLocale } from "@/lib/i18n/locale";
import type { SuggestionSource } from "@/features/finance/suggestions";

export const suggestionsText: Record<
  UiLocale,
  {
    proposes: string;
    accept: string;
    accepting: string;
    sources: Record<SuggestionSource, string>;
    foreign: string;
    bannerTitle: (count: number) => string;
    bannerIntro: string;
    acceptAll: (count: number) => string;
    acceptedDemo: string;
  }
> = {
  en: {
    proposes: "NEVIO suggests",
    accept: "Accept",
    accepting: "Saving…",
    sources: {
      history: "as you did before with this counterparty",
      merchant: "a known work tool",
      category: "usual for this label",
      account: "like the rest of this account",
    },
    foreign: "Supplier from abroad: check on the invoice whether it carries Spanish VAT or none.",
    bannerTitle: (count) => (count === 1 ? "1 movement sorted for you" : `${count} movements sorted for you`),
    bannerIntro: "NEVIO learns from your choices and proposes the label, business or personal, and the VAT. Check the list, then accept in one click. You can change any of them later.",
    acceptAll: (count) => (count === 1 ? "Accept the suggestion" : `Accept the ${count} suggestions`),
    acceptedDemo: "In the demo, nothing is saved.",
  },
  es: {
    proposes: "NEVIO propone",
    accept: "Aceptar",
    accepting: "Guardando…",
    sources: {
      history: "como hiciste antes con este proveedor",
      merchant: "herramienta de trabajo conocida",
      category: "lo habitual en esta categoría",
      account: "como el resto de esta cuenta",
    },
    foreign: "Proveedor extranjero: mira en la factura si lleva IVA español o va sin IVA.",
    bannerTitle: (count) => (count === 1 ? "1 movimiento ya clasificado por NEVIO" : `${count} movimientos ya clasificados por NEVIO`),
    bannerIntro: "NEVIO aprende de tus elecciones y propone la categoría, si es de tu actividad o personal, y el IVA. Repasa la lista y acepta con un clic. Puedes cambiar cualquiera después.",
    acceptAll: (count) => (count === 1 ? "Aceptar la sugerencia" : `Aceptar las ${count} sugerencias`),
    acceptedDemo: "En la demo no se guarda nada.",
  },
};
