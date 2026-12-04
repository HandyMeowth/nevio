import type { UiLocale } from "@/lib/i18n/locale";

export type AeatText = {
  title: string;
  intro: string;
  steps: readonly string[];
  choices: string;
  missing: (count: number) => string;
  taxId: string;
  taxIdHint: string;
  name: string;
  nameHint: string;
  privacy: string;
  download: string;
  errors: Record<"taxid" | "name" | "input" | "read" | "plan", string>;
  m130: {
    intro: string;
    steps: readonly string[];
    note: string;
    surnames: string;
    firstName: string;
    inputError: string;
  };
};

export const aeatText: Record<UiLocale, AeatText> = {
  en: {
    title: "File for the AEAT site",
    intro: "NEVIO can write this estimate as a file in the official Modelo 303 format. You import it on the AEAT site, check every box, and file it yourself. NEVIO files nothing.",
    steps: [
      "Download the file.",
      "On the AEAT site, open Modelo 303, 2026 filing, and choose Import before typing anything: the import replaces whatever the form holds.",
      "Check and correct every box, then file there. All boxes stay editable after the import.",
    ],
    choices: "The file assumes: general regime only, no cash accounting, no special pro rata, not in SII and, in the fourth quarter, that you file the annual summary (Modelo 390). A negative result is set to be carried forward. Change this on the AEAT form if your case differs.",
    missing: (count) => `${count} business movement${count === 1 ? " has" : "s have"} no VAT details and ${count === 1 ? "is" : "are"} not in the file. Complete them first.`,
    taxId: "Your NIF or NIE",
    taxIdHint: "For example 12345678Z.",
    name: "Surnames and first name",
    nameHint: "As the AEAT knows you.",
    privacy: "Your NIF and name go into this file only. NEVIO does not store them.",
    download: "Download the file",
    errors: {
      taxid: "That NIF or NIE is not valid. Check the digits and the letter.",
      name: "Write your surnames and first name.",
      input: "Choose a quarter of 2026 and a valid amount of credits, then try again.",
      read: "Your movements could not be read. Try again.",
      plan: "The file for the AEAT is part of the NEVIO plan. Subscribe in Settings. The estimate above stays free.",
    },
    m130: {
      intro: "NEVIO can write this estimate as a file in the official Modelo 130 format. You import it on the AEAT site, check every box, and file it yourself. NEVIO files nothing.",
      steps: [
        "Download the file.",
        "On the AEAT site, open Modelo 130, electronic filing, and choose Import before typing anything: the import replaces whatever the form holds.",
        "Check and correct every box, then file there. All boxes stay editable after the import.",
      ],
      note: "The file is built from the figures in the form as they are now, for the fourth quarter of 2026, and is not a complementary return.",
      surnames: "Surnames",
      firstName: "First name",
      inputError: "The figures of the form are not valid. Calculate the estimate again, then download the file.",
    },
  },
  es: {
    title: "Fichero para la Sede de la AEAT",
    intro: "NEVIO puede escribir esta estimación como un fichero en el formato oficial del Modelo 303. Lo importas en la Sede de la AEAT, compruebas cada casilla y lo presentas tú. NEVIO no presenta nada.",
    steps: [
      "Descarga el fichero.",
      "En la Sede de la AEAT, abre Modelo 303, presentación del ejercicio 2026, y elige Importar antes de escribir nada: al importar se pierde lo que ya hubiera en el formulario.",
      "Comprueba y corrige cada casilla y preséntalo allí. Todas las casillas siguen siendo editables tras importar.",
    ],
    choices: "El fichero supone: solo régimen general, sin criterio de caja, sin prorrata especial, sin SII y, en el cuarto trimestre, que presentas el resumen anual (Modelo 390). Un resultado negativo se marca a compensar. Cámbialo en el formulario de la AEAT si tu caso es distinto.",
    missing: (count) => `${count} movimiento${count === 1 ? "" : "s"} de actividad no ${count === 1 ? "tiene" : "tienen"} datos de IVA y no ${count === 1 ? "está" : "están"} en el fichero. Complétalos antes.`,
    taxId: "Tu NIF o NIE",
    taxIdHint: "Por ejemplo 12345678Z.",
    name: "Apellidos y nombre",
    nameHint: "Tal como figuras en la AEAT.",
    privacy: "Tu NIF y tu nombre solo van en este fichero. NEVIO no los guarda.",
    download: "Descargar el fichero",
    errors: {
      taxid: "Ese NIF o NIE no es válido. Revisa los dígitos y la letra.",
      name: "Escribe tus apellidos y tu nombre.",
      input: "Elige un trimestre de 2026 y un importe de cuotas válido e inténtalo de nuevo.",
      read: "No se han podido leer tus movimientos. Inténtalo de nuevo.",
      plan: "El fichero para la AEAT forma parte del plan NEVIO. Suscríbete en Ajustes. La estimación de arriba sigue siendo gratuita.",
    },
    m130: {
      intro: "NEVIO puede escribir esta estimación como un fichero en el formato oficial del Modelo 130. Lo importas en la Sede de la AEAT, compruebas cada casilla y lo presentas tú. NEVIO no presenta nada.",
      steps: [
        "Descarga el fichero.",
        "En la Sede de la AEAT, abre Modelo 130, presentación electrónica, y elige Importar antes de escribir nada: al importar se pierde lo que ya hubiera en el formulario.",
        "Comprueba y corrige cada casilla y preséntalo allí. Todas las casillas siguen siendo editables tras importar.",
      ],
      note: "El fichero se genera con las cifras del formulario tal como están ahora, para el cuarto trimestre de 2026, y no es una declaración complementaria.",
      surnames: "Apellidos",
      firstName: "Nombre",
      inputError: "Las cifras del formulario no son válidas. Calcula de nuevo la estimación y descarga después el fichero.",
    },
  },
};
