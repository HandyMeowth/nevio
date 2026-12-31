import type { UiLocale } from "@/lib/i18n/locale";

export type NewsText = {
  eyebrow: string;
  title: string;
  intro: string;
  formTitle: string;
  formBody: string;
  email: string;
  consent: string;
  submit: string;
  sending: string;
  sent: string;
  invalid: string;
  consentMissing: string;
  unavailable: string;
  failed: string;
  confirmed: string;
  expired: string;
  confirmFailed: string;
  confirmSubject: string;
  confirmText: string;
  confirmTitle: string;
  confirmAction: string;
  timelineTitle: string;
  timelineIntro: string;
  effect: string;
  source: string;
  empty: string;
  guidesTitle: string;
  allRules: string;
  inApp: string;
  highlightsTitle: string;
  highlightsIntro: string;
  seeAll: string;
  newsTab: string;
  pageTitle: string;
  pagePromise: string;
  regionLabel: string;
  regionUnset: string;
  startYearLabel: string;
  startYearUnset: string;
  startYearThis: string;
  startYearLast: string;
  startYearEarlier: string;
  confirmedTitle: string;
  confirmedIntro: string;
  deadlinesTitle: string;
  noDeadline: string;
  calculators: string;
  issuesTitle: string;
  issueOf: (date: string) => string;
  issueEyebrow: string;
  issueIntro: string;
  issueNoChange: string;
  issueNews: string;
  issueLiving: string;
  issueMoney: string;
  issueGuides: string;
  issueSubscribeTitle: string;
  allIssues: string;
  guideFormLead: string;
  fiscalCardTitle: string;
  fiscalCardBody: string;
  barcelonaCardTitle: string;
  barcelonaCardBody: string;
  madridCardTitle: string;
  madridCardBody: string;
};

export type CityNewsText = {
  formTitle: string;
  formBody: string;
  email: string;
  consent: string;
  submit: string;
  sending: string;
  sent: string;
  invalid: string;
  consentMissing: string;
  unavailable: string;
  failed: string;
  confirmed: string;
  confirmSubject: string;
  confirmText: string;
  confirmTitle: string;
  confirmAction: string;
  confirmedEyebrow: string;
  confirmedHeadline: string;
  confirmedFirstIssue: string;
  confirmedNextIssue: string;
  confirmedInbox: string;
  confirmedGetsTitle: string;
  confirmedPick: string;
  confirmedBook: string;
  confirmedPaperwork: string;
  confirmedFollow: string;
  confirmedAlso: string;
};

export const cityNewsText: Record<"barcelona" | "madrid", CityNewsText> = {
  barcelona: {
    formTitle: "NEVIO Barcelona",
    formBody: "Every Thursday, in English: weekend plans, exhibitions, openings, good deals, language and paperwork.",
    email: "Your email",
    consent: "I want to receive NEVIO Barcelona. I can leave at any time from any issue.",
    submit: "Subscribe",
    sending: "Sending…",
    sent: "Done. Check your inbox and confirm with the link we just sent. Nothing is saved until you do.",
    invalid: "This email address does not look right.",
    consentMissing: "Tick the box to confirm you want it.",
    unavailable: "The newsletter opens soon. The news below is already up to date.",
    failed: "The email could not be sent. Try again in a few minutes.",
    confirmed: "You are subscribed to NEVIO Barcelona. The next issue arrives on Thursday.",
    confirmSubject: "Confirm your NEVIO Barcelona subscription",
    confirmText:
      "Hello,\n\nSomeone, probably you, asked to receive NEVIO Barcelona at this address: every Thursday, in English, weekend plans, exhibitions, openings, good deals, language and paperwork.\n\nConfirm with the button below within 3 days.\n\nIf it was not you, ignore this email: nothing is saved.",
    confirmTitle: "One click to confirm",
    confirmAction: "Confirm my subscription",
    confirmedEyebrow: "NEVIO BARCELONA",
    confirmedHeadline: "You're in.",
    confirmedFirstIssue: "Your first issue arrives on Thursday 14 January.",
    confirmedNextIssue: "Your next issue arrives on Thursday morning.",
    confirmedInbox: "Add hello@stackedge.ai to your contacts so it lands in your inbox.",
    confirmedGetsTitle: "Every Thursday you get",
    confirmedPick: "Three picks for the weekend",
    confirmedBook: "What to book before it sells out",
    confirmedPaperwork: "One paperwork tip in plain English",
    confirmedFollow: "Follow @nevio_barcelona",
    confirmedAlso: "Also get NEVIO Madrid",
  },
  madrid: {
    formTitle: "NEVIO Madrid",
    formBody: "Every Thursday, in English: weekend plans, exhibitions, openings, good deals, language and paperwork.",
    email: "Your email",
    consent: "I want to receive NEVIO Madrid. I can leave at any time from any issue.",
    submit: "Subscribe",
    sending: "Sending…",
    sent: "Done. Check your inbox and confirm with the link we just sent. Nothing is saved until you do.",
    invalid: "This email address does not look right.",
    consentMissing: "Tick the box to confirm you want it.",
    unavailable: "The newsletter opens soon. The news below is already up to date.",
    failed: "The email could not be sent. Try again in a few minutes.",
    confirmed: "You are subscribed to NEVIO Madrid. The next issue arrives on Thursday.",
    confirmSubject: "Confirm your NEVIO Madrid subscription",
    confirmText:
      "Hello,\n\nSomeone, probably you, asked to receive NEVIO Madrid at this address: every Thursday, in English, weekend plans, exhibitions, openings, good deals, language and paperwork.\n\nConfirm with the button below within 3 days.\n\nIf it was not you, ignore this email: nothing is saved.",
    confirmTitle: "One click to confirm",
    confirmAction: "Confirm my subscription",
    confirmedEyebrow: "NEVIO MADRID",
    confirmedHeadline: "You're in.",
    confirmedFirstIssue: "Your first issue arrives on Thursday 14 January.",
    confirmedNextIssue: "Your next issue arrives on Thursday morning.",
    confirmedInbox: "Add hello@stackedge.ai to your contacts so it lands in your inbox.",
    confirmedGetsTitle: "Every Thursday you get",
    confirmedPick: "Three picks for the weekend",
    confirmedBook: "What to book before it sells out",
    confirmedPaperwork: "One paperwork tip in plain English",
    confirmedFollow: "Follow @nevio_madrid",
    confirmedAlso: "Also get NEVIO Barcelona",
  },
};

export const newsText: Record<UiLocale, NewsText> = {
  en: {
    eyebrow: "News",
    title: "What changes for the self-employed in Spain",
    intro: "Every change to the rules NEVIO uses, with its official source and what NEVIO did about it. On the first Tuesday of the month, the summary in your inbox.",
    formTitle: "The monthly newsletter",
    formBody: "On the first Tuesday of the month: what changed, the next deadlines, the new guides and life in Spain. Free, in English or Spanish, one click to leave.",
    email: "Your email",
    consent: "I want to receive the NEVIO monthly newsletter. I can leave at any time from any issue.",
    submit: "Subscribe",
    sending: "Sending…",
    sent: "Done. Check your inbox and confirm with the link we just sent. Nothing is saved until you do.",
    invalid: "This email address does not look right.",
    consentMissing: "Tick the box to confirm you want it.",
    unavailable: "The newsletter opens soon. The news below is already up to date.",
    failed: "The email could not be sent. Try again in a few minutes.",
    confirmed: "You are subscribed. The next issue arrives on the first Tuesday of the month.",
    expired: "This link is no longer valid. Subscribe again below.",
    confirmFailed: "The subscription could not be saved. Try the link again in a few minutes.",
    confirmSubject: "Confirm your NEVIO newsletter subscription",
    confirmText: "Hello,\n\nSomeone, probably you, asked to receive the NEVIO monthly newsletter at this address: on the first Tuesday of the month, what changed for the self-employed in Spain, the next deadlines, the new guides and life in Spain.\n\nConfirm with the button below within 3 days.\n\nIf it was not you, ignore this email: nothing is saved.",
    confirmTitle: "One click to confirm",
    confirmAction: "Confirm my subscription",
    timelineTitle: "Every change, newest first",
    timelineIntro: "Only official sources count: the BOE, the Agencia Tributaria and the Seguridad Social.",
    effect: "What NEVIO did",
    source: "Source",
    empty: "No change yet.",
    guidesTitle: "Guides on recent changes",
    allRules: "Every rule NEVIO uses",
    inApp: "With an account, NEVIO also emails you when a change touches your own figures.",
    highlightsTitle: "What changes for the self-employed",
    highlightsIntro: "The latest official changes, and what NEVIO did about each one.",
    seeAll: "See all the news",
    newsTab: "News",
    pageTitle: "The NEVIO newsletters",
    pagePromise: "Three newsletters. NEVIO Fiscal is monthly, on the first Tuesday, in Spanish and English. NEVIO Barcelona and NEVIO Madrid go out every Thursday, in English, for expats.",
    regionLabel: "Autonomous community",
    regionUnset: "Prefer not to say",
    startYearLabel: "Year you registered as self-employed",
    startYearUnset: "Prefer not to say",
    startYearThis: "This year",
    startYearLast: "Last year",
    startYearEarlier: "Earlier",
    confirmedTitle: "You are subscribed",
    confirmedIntro: "These are the next filing deadlines. The dates come from the official calendar.",
    deadlinesTitle: "Next deadlines",
    noDeadline: "There is no deadline ahead.",
    calculators: "See the calculators",
    issuesTitle: "Latest issues",
    issueOf: (day) => {
      const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      return `${months[Number(day.slice(5, 7)) - 1] ?? ""} ${day.slice(0, 4)}`;
    },
    issueEyebrow: "Monthly newsletter",
    issueIntro: "What changed this month for the self-employed in Spain.",
    issueNoChange: "None of the rules NEVIO uses changed this month.",
    issueNews: "This month in Spain",
    issueLiving: "Living in Spain",
    issueMoney: "Money you may be missing",
    issueGuides: "New or checked guides",
    issueSubscribeTitle: "Get the next one on the first Tuesday of the month",
    allIssues: "All issues",
    guideFormLead: "Rules like these change. One email on the first Tuesday of the month tells you when they do.",
    fiscalCardTitle: "NEVIO Fiscal",
    fiscalCardBody: "Monthly, on the first Tuesday, in Spanish and English. What changed for the self-employed, shaped by your region and the year you registered.",
    barcelonaCardTitle: "NEVIO Barcelona",
    barcelonaCardBody: "Every Thursday, in English, for expats: weekend plans, exhibitions, openings, good deals, language and paperwork.",
    madridCardTitle: "NEVIO Madrid",
    madridCardBody: "Every Thursday, in English, for expats: weekend plans, exhibitions, openings, good deals, language and paperwork.",
  },
  es: {
    eyebrow: "Novedades",
    title: "Lo que cambia para los autónomos en España",
    intro: "Cada cambio en las reglas que usa NEVIO, con su fuente oficial y lo que hizo NEVIO. El primer martes del mes, el resumen en tu correo.",
    formTitle: "La newsletter mensual",
    formBody: "El primer martes del mes: qué cambió, los próximos plazos, las guías nuevas y vivir en España. Gratis, en español o en inglés, y te das de baja con un clic.",
    email: "Tu correo",
    consent: "Quiero recibir la newsletter mensual de NEVIO. Puedo darme de baja cuando quiera desde cualquier envío.",
    submit: "Suscribirme",
    sending: "Enviando…",
    sent: "Hecho. Mira tu correo y confirma con el enlace que te acabamos de enviar. No guardamos nada hasta entonces.",
    invalid: "Este correo no parece válido.",
    consentMissing: "Marca la casilla para confirmar que la quieres.",
    unavailable: "La newsletter abre pronto. Las novedades de abajo ya están al día.",
    failed: "No se pudo enviar el correo. Inténtalo de nuevo en unos minutos.",
    confirmed: "Ya estás suscrito. El próximo envío llega el primer martes del mes.",
    expired: "Este enlace ya no es válido. Suscríbete de nuevo abajo.",
    confirmFailed: "No se pudo guardar la suscripción. Prueba el enlace de nuevo en unos minutos.",
    confirmSubject: "Confirma tu suscripción a la newsletter de NEVIO",
    confirmText: "Hola:\n\nAlguien, seguramente tú, pidió recibir la newsletter mensual de NEVIO en esta dirección: el primer martes del mes, lo que cambió para los autónomos, los próximos plazos, las guías nuevas y la vida en España.\n\nConfírmalo con el botón de abajo en los próximos 3 días.\n\nSi no fuiste tú, ignora este correo: no se guarda nada.",
    confirmTitle: "Un clic para confirmar",
    confirmAction: "Confirmar mi suscripción",
    timelineTitle: "Todos los cambios, del más reciente al más antiguo",
    timelineIntro: "Solo cuentan las fuentes oficiales: el BOE, la Agencia Tributaria y la Seguridad Social.",
    effect: "Qué hizo NEVIO",
    source: "Fuente",
    empty: "Aún no hay cambios.",
    guidesTitle: "Guías sobre los últimos cambios",
    allRules: "Todas las reglas que usa NEVIO",
    inApp: "Con una cuenta, NEVIO además te avisa por correo cuando un cambio toca tus propias cifras.",
    highlightsTitle: "Lo que cambia para los autónomos",
    highlightsIntro: "Los últimos cambios oficiales, y lo que hizo NEVIO con cada uno.",
    seeAll: "Ver todas las novedades",
    newsTab: "Novedades",
    pageTitle: "Las newsletters de NEVIO",
    pagePromise: "Tres newsletters. NEVIO Fiscal es mensual, el primer martes, en español y en inglés. NEVIO Barcelona y NEVIO Madrid salen cada jueves, en inglés, para expatriados.",
    regionLabel: "Comunidad autónoma",
    regionUnset: "Prefiero no decirlo",
    startYearLabel: "Año de alta como autónomo",
    startYearUnset: "Prefiero no decirlo",
    startYearThis: "Este año",
    startYearLast: "El año pasado",
    startYearEarlier: "Antes",
    confirmedTitle: "Ya estás suscrito",
    confirmedIntro: "Estos son los próximos plazos. Las fechas salen del calendario oficial.",
    deadlinesTitle: "Próximos plazos",
    noDeadline: "No hay un plazo por delante.",
    calculators: "Ver las calculadoras",
    issuesTitle: "Últimos números",
    issueOf: (day) => {
      const months = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
      return `${months[Number(day.slice(5, 7)) - 1] ?? ""} de ${day.slice(0, 4)}`;
    },
    issueEyebrow: "Newsletter mensual",
    issueIntro: "Lo que cambió este mes para los autónomos en España.",
    issueNoChange: "Este mes no cambió ninguna de las reglas que usa NEVIO.",
    issueNews: "Este mes en España",
    issueLiving: "Vivir en España",
    issueMoney: "Dinero que quizá no reclamas",
    issueGuides: "Guías nuevas o revisadas (en inglés)",
    issueSubscribeTitle: "Recibe el próximo el primer martes del mes",
    allIssues: "Todos los números",
    guideFormLead: "Reglas como estas cambian. Un correo el primer martes del mes te avisa cuando ocurre.",
    fiscalCardTitle: "NEVIO Fiscal",
    fiscalCardBody: "Mensual, el primer martes, en español y en inglés. Lo que cambió para los autónomos, según tu comunidad y tu año de alta.",
    barcelonaCardTitle: "NEVIO Barcelona",
    barcelonaCardBody: "Cada jueves, en inglés, para expatriados: planes del fin de semana, exposiciones, aperturas, buenos planes, idioma y trámites.",
    madridCardTitle: "NEVIO Madrid",
    madridCardBody: "Cada jueves, en inglés, para expatriados: planes del fin de semana, exposiciones, aperturas, buenos planes, idioma y trámites.",
  },
};
