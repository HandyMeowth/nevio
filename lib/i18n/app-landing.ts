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
  /** Numbered steps, for the browser the visitor is in. */
  steps: { iphone: readonly string[]; iphoneOther: readonly string[]; android: readonly string[] };
  free: string;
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
    installOn: "Get it on",
    stores: [
      { name: "iPhone", steps: "Open nevio.stackedge.ai in Safari, tap Share, then Add to Home Screen." },
      { name: "Android", steps: "Open nevio.stackedge.ai in Chrome, tap the menu, then Install app." },
    ],
    steps: {
      iphone: ["Open nevio.stackedge.ai in Safari.", "Tap Share: the square with an arrow, or ··· at the bottom and then Share.", "Scroll down and tap Add to Home Screen, then Add.", "Open NEVIO from its icon on your home screen."],
      iphoneOther: ["Copy nevio.stackedge.ai and open it in Safari: on iPhone, installing works from Safari.", "Tap Share: the square with an arrow, or ··· at the bottom and then Share.", "Scroll down and tap Add to Home Screen, then Add.", "Open NEVIO from its icon on your home screen."],
      android: ["Open nevio.stackedge.ai in Chrome.", "Tap the menu ⋮ at the top right.", "Tap Install app (or Add to Home screen), then Install.", "Open NEVIO from its icon on your home screen."],
    },
    free: "Free, nothing to download from a store, in a minute.",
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
    installOn: "Descargar en",
    stores: [
      { name: "iPhone", steps: "Abre nevio.stackedge.ai en Safari, toca Compartir y luego Añadir a pantalla de inicio." },
      { name: "Android", steps: "Abre nevio.stackedge.ai en Chrome, toca el menú y luego Instalar app." },
    ],
    steps: {
      iphone: ["Abre nevio.stackedge.ai en Safari.", "Toca Compartir: el cuadrado con la flecha, o ··· abajo y luego Compartir.", "Baja y toca Añadir a pantalla de inicio, luego Añadir.", "Abre NEVIO desde su icono en tu pantalla de inicio."],
      iphoneOther: ["Copia nevio.stackedge.ai y ábrelo en Safari: en iPhone se instala desde Safari.", "Toca Compartir: el cuadrado con la flecha, o ··· abajo y luego Compartir.", "Baja y toca Añadir a pantalla de inicio, luego Añadir.", "Abre NEVIO desde su icono en tu pantalla de inicio."],
      android: ["Abre nevio.stackedge.ai en Chrome.", "Toca el menú ⋮ arriba a la derecha.", "Toca Instalar app (o Añadir a pantalla de inicio) y luego Instalar.", "Abre NEVIO desde su icono en tu pantalla de inicio."],
    },
    free: "Gratis, sin pasar por ninguna tienda de apps, en un minuto.",
  },
};
