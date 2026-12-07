import type { UiLocale } from "@/lib/i18n/locale";

export type HelpText = {
  eyebrow: string;
  title: string;
  intro: string;
  questions: readonly { q: string; a: string }[];
  contactTitle: string;
  contactBody: (email: string) => string;
  contactNote: string;
};

export const helpText: Record<UiLocale, HelpText> = {
  en: {
    eyebrow: "Help",
    title: "Help and contact",
    intro: "Short answers to what people ask first. If yours is not here, write to us.",
    questions: [
      { q: "What does NEVIO do?", a: "It reads the bank movements you import, lets you mark the ones of your activity, and estimates your VAT (Modelo 303), your income tax instalment (Modelo 130) and your self-employed contribution. It also creates your invoices and keeps your receipts." },
      { q: "Does NEVIO file my returns?", a: "No. NEVIO prepares the figures and, with the paid plan, a file in the official format. You import it on the AEAT site, check every box and file there yourself." },
      { q: "Are the figures official?", a: "No. They are estimates calculated with fixed rules. Each rule shows its official source and the day it was checked, on the Rules page. Check every figure before you file." },
      { q: "Does NEVIO connect to my bank?", a: "No. You import a CSV file downloaded from your bank. NEVIO never asks for your bank password." },
      { q: "Which years does it cover?", a: "The 2026 tax year. The 2027 rules are added when they are officially published." },
      { q: "What is free, and what is paid?", a: "Imports, estimates, invoices with PDF, documents, the calendar and reminders are free. The AEAT files, automatic reading of documents, invoices sent by email and NEVIO AI are part of the NEVIO plan." },
      { q: "How do I cancel the paid plan?", a: "In Settings, open your subscription and cancel. The plan stays open until the end of the period you paid for. You can also withdraw within 14 days of your first purchase." },
      { q: "How do I delete my account and my data?", a: "In Settings, download a copy first, then ask for the deletion. The account is erased 30 days later, and you can change your mind until then." },
      { q: "Is NEVIO a Veri*Factu invoicing system?", a: "Partly. NEVIO already chains each invoicing record with its hash, as Real Decreto 1007/2023 asks. What is missing is sending them to the AEAT and printing the QR code, which the law requires from 6 October 2028. Check with your adviser that this fits your obligations." },
    ],
    contactTitle: "Contact",
    contactBody: (email) => `Write to ${email}. We answer on working days.`,
    contactNote: "Do not send passwords, card numbers or bank details by email. NEVIO gives no tax advice: for a decision about your own case, ask your adviser.",
  },
  es: {
    eyebrow: "Ayuda",
    title: "Ayuda y contacto",
    intro: "Respuestas cortas a lo que se pregunta primero. Si la tuya no está, escríbenos.",
    questions: [
      { q: "¿Qué hace NEVIO?", a: "Lee los movimientos bancarios que importas, te deja marcar los de tu actividad y estima tu IVA (Modelo 303), tu pago fraccionado de IRPF (Modelo 130) y tu cuota de autónomos. También crea tus facturas y guarda tus justificantes." },
      { q: "¿NEVIO presenta mis declaraciones?", a: "No. NEVIO prepara las cifras y, con el plan de pago, un fichero en el formato oficial. Lo importas en la Sede de la AEAT, revisas cada casilla y presentas allí tú mismo." },
      { q: "¿Las cifras son oficiales?", a: "No. Son estimaciones calculadas con reglas fijas. Cada regla muestra su fuente oficial y el día en que se revisó, en la página Reglas. Revisa cada cifra antes de presentar." },
      { q: "¿NEVIO se conecta a mi banco?", a: "No. Importas un fichero CSV descargado de tu banco. NEVIO nunca te pide la contraseña del banco." },
      { q: "¿Qué años cubre?", a: "El ejercicio 2026. Las reglas de 2027 se añaden cuando se publican oficialmente." },
      { q: "¿Qué es gratis y qué es de pago?", a: "La importación, las estimaciones, las facturas con PDF, los documentos, el calendario y los recordatorios son gratis. Los ficheros para la AEAT, la lectura automática de documentos, el envío de facturas por email y NEVIO AI forman parte del plan NEVIO." },
      { q: "¿Cómo cancelo el plan de pago?", a: "En Ajustes, abre tu suscripción y cancela. El plan sigue abierto hasta el final del periodo que has pagado. También puedes desistir en los 14 días siguientes a tu primera compra." },
      { q: "¿Cómo elimino mi cuenta y mis datos?", a: "En Ajustes, descarga antes una copia y pide la eliminación. La cuenta se borra 30 días después, y hasta entonces puedes cambiar de opinión." },
      { q: "¿NEVIO es un sistema de facturación Veri*Factu?", a: "En parte. NEVIO ya encadena cada registro de facturación con su huella, como pide el Real Decreto 1007/2023. Falta enviarlos a la AEAT e imprimir el código QR, obligatorio desde el 6 de octubre de 2028. Consulta con tu asesor que esto se ajusta a tus obligaciones." },
    ],
    contactTitle: "Contacto",
    contactBody: (email) => `Escribe a ${email}. Respondemos en días laborables.`,
    contactNote: "No envíes contraseñas, números de tarjeta ni datos bancarios por email. NEVIO no da asesoramiento fiscal: para una decisión sobre tu caso, consulta a tu asesor.",
  },
};
