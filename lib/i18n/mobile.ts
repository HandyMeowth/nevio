import type { UiLocale } from "@/lib/i18n/locale";

type MobileText = {
  eyebrow: string;
  photo: string;
  photoHint: string;
  preparing: string;
  saving: string;
  sort: (count: number) => string;
  nothingToSort: string;
  nextDeadline: (model: string, days: number) => string;
  demoSaved: string;
  photoErrors: Record<"camera" | "too-large" | "type" | "save" | "other", string>;
  install: {
    title: string;
    body: string;
    button: string;
    iosSteps: string;
    installed: string;
  };
  shareErrors: Record<"no-file" | "too-large" | "type" | "save", string>;
};

export const mobileText: Record<UiLocale, MobileText> = {
  en: {
    eyebrow: "On your phone",
    photo: "Photo of a receipt",
    photoHint: "The photo is saved in Documents. NEVIO can then read it and attach it to its movement.",
    preparing: "Preparing the photo…",
    saving: "Saving…",
    sort: (count) => (count === 1 ? "Sort 1 movement" : `Sort ${count} movements`),
    nothingToSort: "Every movement is sorted.",
    nextDeadline: (model, days) => (days === 0 ? `${model} is due today` : days === 1 ? `${model} is due tomorrow` : `${model} is due in ${days} days`),
    demoSaved: "In the demo the photo is not saved. With your account it goes to Documents.",
    photoErrors: {
      camera: "The photo could not be opened. Try again, or upload it from Documents.",
      "too-large": "The photo is still larger than 4 MB. Take it a little further away.",
      type: "This file is not a photo, a PDF or a PNG.",
      save: "The photo could not be saved. Try again.",
      other: "Something went wrong. Try again.",
    },
    install: {
      title: "NEVIO on your home screen",
      body: "It opens like an app, full screen, and you can send it receipts straight from your other apps.",
      button: "Install NEVIO",
      iosSteps: "On iPhone: open NEVIO in Safari, tap Share, then Add to Home Screen.",
      installed: "NEVIO is installed on this device.",
    },
    shareErrors: {
      "no-file": "Nothing reached NEVIO. Share a PDF, JPG or PNG file.",
      "too-large": "The file is larger than 4 MB. For a photo, use the Photo of a receipt button.",
      type: "NEVIO keeps PDF, JPG and PNG files only.",
      save: "The file could not be saved. Try again.",
    },
  },
  es: {
    eyebrow: "En tu móvil",
    photo: "Foto de un ticket",
    photoHint: "La foto se guarda en Justificantes. NEVIO puede leerla y unirla a su movimiento.",
    preparing: "Preparando la foto…",
    saving: "Guardando…",
    sort: (count) => (count === 1 ? "Ordenar 1 movimiento" : `Ordenar ${count} movimientos`),
    nothingToSort: "Todos tus movimientos están ordenados.",
    nextDeadline: (model, days) => (days === 0 ? `El ${model} vence hoy` : days === 1 ? `El ${model} vence mañana` : `El ${model} vence en ${days} días`),
    demoSaved: "En la demo la foto no se guarda. Con tu cuenta va a Justificantes.",
    photoErrors: {
      camera: "No se pudo abrir la foto. Prueba otra vez o súbela desde Justificantes.",
      "too-large": "La foto sigue pasando de 4 MB. Hazla un poco más lejos.",
      type: "Este archivo no es una foto, un PDF ni un PNG.",
      save: "No se pudo guardar la foto. Prueba otra vez.",
      other: "Algo ha fallado. Prueba otra vez.",
    },
    install: {
      title: "NEVIO en tu pantalla de inicio",
      body: "Se abre como una app, a pantalla completa, y puedes mandarle tickets desde tus otras apps.",
      button: "Instalar NEVIO",
      iosSteps: "En iPhone: abre NEVIO en Safari, toca Compartir y luego Añadir a pantalla de inicio.",
      installed: "NEVIO está instalado en este dispositivo.",
    },
    shareErrors: {
      "no-file": "No ha llegado nada a NEVIO. Comparte un PDF, JPG o PNG.",
      "too-large": "El archivo pasa de 4 MB. Para una foto, usa el botón Foto de un ticket.",
      type: "NEVIO solo guarda archivos PDF, JPG y PNG.",
      save: "No se pudo guardar el archivo. Prueba otra vez.",
    },
  },
};
