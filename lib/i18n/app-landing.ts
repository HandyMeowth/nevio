import type { UiLocale } from "@/lib/i18n/locale";

export const appLandingText: Record<UiLocale, {
  hero: string;
  eyebrow: string;
  title: string;
  intro: string;
  points: readonly { title: string; text: string }[];
  cta: string;
  install: string;
  phoneLabel: string;
  installOn: string;
  stores: readonly { name: string; steps: string }[];
  /** Steps for the browser the visitor is already in. */
  here: { iphoneSafari: string; iphoneOther: string; android: string };
}> = {
  en: {
    hero: "New: NEVIO on your phone",
    eyebrow: "Mobile app",
    title: "Your taxes in your pocket",
    intro: "NEVIO installs on your phone from the browser, with no store and nothing extra to pay. It opens full screen, like any app.",
    points: [
      { title: "A photo of the receipt, done", text: "Snap the receipt at the till. NEVIO keeps it, reads it and attaches it to its bank movement." },
      { title: "Send it any invoice", text: "Got a PDF by email or WhatsApp? Share it to NEVIO and it lands in your documents (Android)." },
      { title: "What matters, as you open it", text: "What to put aside, the movements left to sort and the next deadline, on the first screen." },
    ],
    cta: "Create my account and install",
    install: "On iPhone: Safari, Share, Add to Home Screen. On Android: Chrome offers Install.",
    phoneLabel: "The first screen of NEVIO on a phone, with the sample data of the demo",
    installOn: "Install on",
    stores: [
      { name: "iPhone", steps: "Open nevio.stackedge.ai in Safari, tap Share, then Add to Home Screen." },
      { name: "Android", steps: "Open nevio.stackedge.ai in Chrome, tap the menu, then Install app." },
    ],
    here: {
      iphoneSafari: "You are already in Safari: tap Share (the square with an arrow, or ··· then Share), then Add to Home Screen.",
      iphoneOther: "On iPhone, installing works from Safari: open nevio.stackedge.ai there, tap Share, then Add to Home Screen.",
      android: "Tap the Chrome menu (⋮), then Install app or Add to Home screen.",
    },
  },
  es: {
    hero: "Nuevo: NEVIO en tu móvil",
    eyebrow: "App móvil",
    title: "Tus impuestos, en el bolsillo",
    intro: "NEVIO se instala en tu móvil desde el navegador, sin tienda de apps y sin pagar nada más. Se abre a pantalla completa, como cualquier app.",
    points: [
      { title: "Foto al ticket y listo", text: "Haz la foto en la caja. NEVIO la guarda, la lee y la une a su movimiento del banco." },
      { title: "Mándale cualquier factura", text: "¿Te llega un PDF por email o WhatsApp? Compártelo con NEVIO y queda en tus justificantes (Android)." },
      { title: "Lo importante, nada más abrir", text: "Lo que debes apartar, los movimientos por ordenar y el próximo plazo, en la primera pantalla." },
    ],
    cta: "Crear mi cuenta e instalarla",
    install: "En iPhone: Safari, Compartir, Añadir a pantalla de inicio. En Android: Chrome te ofrece Instalar.",
    phoneLabel: "La primera pantalla de NEVIO en un móvil, con los datos de ejemplo de la demo",
    installOn: "Instalar en",
    stores: [
      { name: "iPhone", steps: "Abre nevio.stackedge.ai en Safari, toca Compartir y luego Añadir a pantalla de inicio." },
      { name: "Android", steps: "Abre nevio.stackedge.ai en Chrome, toca el menú y luego Instalar app." },
    ],
    here: {
      iphoneSafari: "Ya estás en Safari: toca Compartir (el cuadrado con la flecha, o ··· y luego Compartir) y después Añadir a pantalla de inicio.",
      iphoneOther: "En iPhone se instala desde Safari: abre allí nevio.stackedge.ai, toca Compartir y luego Añadir a pantalla de inicio.",
      android: "Toca el menú de Chrome (⋮) y luego Instalar app o Añadir a pantalla de inicio.",
    },
  },
};
