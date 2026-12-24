import type { UiLocale } from "@/lib/i18n/locale";

export type LandingText = {
  tabTitle: string;
  createAccount: string;
  createAnAccount: string;
  signIn: string;
  demoTab: string;
  seeDemo: string;
  priceLine: string;
  product: string;
  mascotAlt: string;
  tiles: readonly [string, string, string, string];
  title: string;
  lede: string;
  panelEyebrow: string;
  panelTitle: string;
  panelIntro: string;
  panelOpen: string;
  panelTabs: { taxes: [string, string]; reta: [string, string]; retirement: [string, string]; money: [string, string]; activity: [string, string] };
  demoEyebrow: string;
  demoTitle: string;
  demoIntro: string;
  demoMore: string;
  demoOthers: readonly { label: string; href: string }[];
  /** The product videos on the home page: two films, then the sorting loop beside the steps. */
  videosEyebrow: string;
  videosTitle: string;
  videosIntro: string;
  videoDayTitle: string;
  videoDemoTitle: string;
  spotlightLabel: string;
  stepsTitle: string;
  steps: readonly { title: string; text: string }[];
  everythingTitle: string;
  everythingIntro: string;
  /** Everything NEVIO does, in groups. `paid` marks what the NEVIO plan adds (decision D23). */
  everything: readonly { title: string; items: readonly { text: string; paid?: boolean }[] }[];
  paidTag: string;
  compareTitle: string;
  compareIntro: string;
  /** Column heads: the row label, NEVIO, an online gestoría. No competitor is named. */
  compareHead: readonly [string, string, string];
  compareRows: readonly { label: string; nevio: string; other: string }[];
  compareNote: string;
  faqTitle: string;
  faq: readonly { q: string; a: string; href?: string; link?: string }[];
  rulesTitle: string;
  rulesBody: string;
  rulesLink: string;
  pricesTitle: string;
  pricesBody: string;
  pricesLink: string;
  /** What NEVIO watches for you: the rights and limits it points out, each with its guide. */
  rightsTitle: string;
  rightsIntro: string;
  rights: readonly { title: string; text: string; href: string; link: string }[];
};

export const landingText: Record<UiLocale, LandingText> = {
  en: {
    tabTitle: "NEVIO: self-employed taxes in Spain, without paying more than you owe",
    createAccount: "Create account",
    createAnAccount: "Create a free account",
    signIn: "Sign in",
    demoTab: "Demo",
    seeDemo: "See the dashboard demo",
    priceLine: "Free to start. NEVIO plan 9.90 EUR a month or 99 EUR a year, no commitment.",
    product: "For the self-employed in Spain",
    mascotAlt: "The NEVIO beaver, arms crossed, in a violet hoodie",
    tiles: ["VAT, income tax and renta", "Contribution and retirement", "Invoices and receipts", "Deadlines and reminders"],
    title: "Invoices, VAT, income tax and your self-employed contribution. All in one place, ready to file.",
    lede: "NEVIO reads your bank movements and receipts, issues your invoices, works out your Modelo 303, 130 and yearly income tax, estimates your contribution and your pension, tells you how much to set aside and warns you before every deadline. Every figure carries its official rule.",
    panelEyebrow: "The panel",
    panelTitle: "Your figures, at a glance",
    panelIntro: "These are the real screens of NEVIO, with the figures of Ana, a sample self-employed designer. With an account, they show yours.",
    panelOpen: "Open this screen in the demo",
    panelTabs: {
      taxes: ["Taxes", "What the quarter costs, by when, and where each amount comes from. Every box stays one click away."],
      reta: ["Social Security", "Your monthly contribution, your bracket on the 2026 scale and how your income was worked out."],
      retirement: ["Retirement", "Your estimated public pension, what a higher base costs and adds, and the income tax a pension plan saves."],
      money: ["Movements and invoices", "Each movement with its label, VAT and withholding; the ones to check stand out. Invoiced against collected, in one bar."],
      activity: ["Your year", "Money in and money out, month by month, and where the money goes."],
    },
    demoEyebrow: "Live demo",
    demoTitle: "How much should you set aside this quarter?",
    demoIntro: "Type what you invoiced. The answer is calculated here, with the same rules as the app. Nothing is sent or saved.",
    demoMore: "More free calculators:",
    demoOthers: [
      { label: "Income tax return for employees", href: "/calculadoras/renta" },
      { label: "Self-employed contribution 2026", href: "/calculadoras/cuota-autonomos" },
      { label: "Modelo 130, fourth quarter", href: "/calculadoras/modelo-130" },
      { label: "Modelo 303", href: "/calculadoras/modelo-303" },
    ],
    rightsTitle: "What NEVIO watches for you",
    rightsIntro: "Rules that are easy to miss. NEVIO points them out, with the official source, and leaves the decision to you.",
    rights: [
      {
        title: "Working a job as well?",
        text: "When you contribute twice over a year, the Seguridad Social may owe you part of it back.",
        href: "/guias/pluriactividad-autonomo-y-asalariado",
        link: "How the refund works",
      },
      {
        title: "Just registered?",
        text: "A reduced contribution applies in your first months, and for longer when your income stays low.",
        href: "/guias/cuota-reducida-nuevos-autonomos",
        link: "How long it lasts",
      },
      {
        title: "Deducting VAT",
        text: "Not every euro of VAT you pay can be deducted. NEVIO shows you where it may be too much, before you file.",
        href: "/guias/iva-deducible-autonomos-limites",
        link: "The three limits",
      },
      {
        title: "Every rule, in the open",
        text: "Each figure comes from a public rule with its official source and the day it was last checked.",
        href: "/reglas",
        link: "See the rules",
      },
    ],
    videosEyebrow: "Video",
    videosTitle: "See NEVIO at work",
    videosIntro: "Two short films with the sample figures of Ana, a self-employed designer in Madrid: her day with NEVIO, then a full tour of the panel.",
    videoDayTitle: "A day in the life of Ana",
    videoDemoTitle: "The full demo",
    spotlightLabel: "Video: NEVIO sorts four new bank movements, and you accept them in one click.",
    stepsTitle: "How it works",
    steps: [
      { title: "Import your movements", text: "Download a CSV file from your bank and import it. NEVIO never asks for your bank password." },
      { title: "Accept the sorting", text: "For each movement NEVIO proposes whether it is business, its label and its VAT, and learns from what you accept. One click to confirm." },
      { title: "File with the figures ready", text: "See your estimates and the amount to set aside, download the file for the AEAT site, and file it yourself." },
    ],
    everythingTitle: "Everything NEVIO does",
    everythingIntro: "From the first bank movement to the file you submit. Items marked NEVIO plan are paid; everything else is free.",
    everything: [{"title": "Your taxes", "items": [{"text": "Modelo 303 and 130 worked out from your movements"}, {"text": "What the quarter costs and how many days are left, on the first screen"}, {"text": "Every box explained, with the rule that fills it"}, {"text": "Official file for the AEAT, with a last check before you download it", "paid": true}, {"text": "Your 2026 income tax return estimated, with your community and your family"}, {"text": "The full return: tax credits, rental income, share sales, individual or joint"}, {"text": "If you also have a salary: your return as employee and self-employed"}, {"text": "Your AEAT tax data, pasted in one step"}, {"text": "VAT and income tax record books in the AEAT format", "paid": true}, {"text": "What if: invoice more or spend less, and see the difference"}, {"text": "Before 31 December: what an expense or a pension plan takes off your income tax"}, {"text": "What your clients already report to the tax agency, compared with your figures"}, {"text": "The invoices you are missing, with the request email written"}, {"text": "Your lowest hourly rate for the take-home you want"}]}, {"title": "Your self-employed contribution", "items": [{"text": "Your contribution and your bracket on the 2026 scale, from your movements"}, {"text": "Minimum or maximum base: what each one costs"}, {"text": "The reduced contribution if you just registered"}, {"text": "The refund if you also work as an employee"}]}, {"title": "Your retirement", "items": [{"text": "Your estimated public pension, with the 2026 rules"}, {"text": "A higher base or a pension plan: what each one costs and brings"}, {"text": "The income tax a self-employed pension plan saves, up to 5.750 EUR a year"}, {"text": "The self-employed pension plans and their costs, in a neutral list"}]}, {"title": "Invoices and expenses", "items": [{"text": "Numbered invoices, with PDF and VAT per line"}, {"text": "Invoiced against collected, and how long each invoice has been waiting"}, {"text": "Every movement sorted by NEVIO, confirmed in one click"}, {"text": "Quick filters, with the movements to check highlighted"}, {"text": "Rectifying invoices in their own series"}, {"text": "Chained invoicing records, ready for Veri*Factu"}, {"text": "Invoices sent by email", "paid": true}, {"text": "Each invoice linked to its payment"}, {"text": "Receipts read automatically, with VAT and withholding proposed", "paid": true}, {"text": "Warnings on what may limit your VAT deduction"}]}, {"title": "Never late", "items": [{"text": "How much to set aside each quarter"}, {"text": "The next deadline as a countdown, the whole year on a timeline"}, {"text": "The tax calendar, for your own calendar app"}, {"text": "An email 15 and 3 days before each deadline"}, {"text": "Another email when a rule behind your figures changes"}]}, {"title": "No black box", "items": [{"text": "Every rule public, with its official source"}, {"text": "The change history of each rule"}, {"text": "NEVIO AI answers in a conversation, with your figures and a link to each screen", "paid": true}, {"text": "A read-only link for your gestor"}, {"text": "Prefer a gestor to file for you? Ayuda T Pymes, our partner gestoría, at 20% off for a year"}, {"text": "Download or delete your data whenever you want"}]}],
    paidTag: "NEVIO plan",
    compareTitle: "NEVIO or an online gestoría",
    compareIntro: "Two ways to handle your taxes. Pick the one that suits you.",
    compareHead: ["", "NEVIO", "An online gestoría"],
    compareRows: [{"label": "Price", "nevio": "Free to start, 9.90 EUR a month for everything", "other": "15 to 65 EUR a month, depending on what it files"}, {"label": "Commitment", "nevio": "None", "other": "Often 3 months"}, {"label": "Who files", "nevio": "You, with the official file ready for the Sede; or Ayuda T Pymes, our partner gestoría, at 20% off", "other": "The gestoría"}, {"label": "Every calculation explained", "nevio": "Yes, box by box, with its source", "other": "Not always"}, {"label": "Invoicing", "nevio": "Included", "other": "Depends on the plan"}, {"label": "Retirement", "nevio": "Pension estimate and the tax saving of a self-employed plan", "other": "Rarely included"}, {"label": "Alert when a rule changes", "nevio": "By email", "other": "Depends on the gestoría"}, {"label": "Personal advice", "nevio": "Not from NEVIO; Ayuda T Pymes, our partner gestoría, advises at 20% off", "other": "Yes"}],
    compareNote: "Online gestoría prices published in 2026, before VAT. Compare before you decide.",
    faqTitle: "Questions",
    faq: [{"q": "Does NEVIO file my taxes?", "a": "No. NEVIO prepares the official file of your Modelo 303 and 130. You import it on the AEAT Sede, check it and sign it yourself, in a few minutes. If you prefer a gestor to file for you, Ayuda T Pymes, our partner gestoría, does it at 20% off for a year, in Spanish or in English (advice in English is given in writing). Or give your own gestor a read-only link to your figures.", "href": "/guias/presentar-modelo-303-con-fichero", "link": "How to file with the file"}, {"q": "Is there a mobile app?", "a": "Yes. NEVIO installs on your phone from the browser, with no store: take a photo of a receipt, share a PDF to it from your other apps (Android) and see what to put aside as you open it."}, {"q": "Do I have to connect my bank?", "a": "No. You download a CSV file from your bank and import it: NEVIO recognises the columns of most banks. It never asks for your bank password, and it proposes how to sort each movement."}, {"q": "Does it replace a tax adviser?", "a": "No. NEVIO calculates with official rules and explains each figure, but gives no tax advice. If your case is complex, ask an adviser before you file."}, {"q": "What does it cover today?", "a": "The 2026 tax year in Spain: VAT (Modelo 303), income tax payments on account (Modelo 130), the record books, the self-employed contribution, your income tax return with credits, rental income and a salary if you have one, and your public pension. The 2027 rules are added once they are officially published."}, {"q": "What is free and what is paid?", "a": "Imports, estimates, invoices, reminders and calculators are free. The NEVIO plan, 9.90 EUR a month before VAT with no commitment, adds the AEAT files, receipt reading, invoices sent by email and NEVIO AI.", "href": "/precios", "link": "See the prices"}, {"q": "What happens when a law changes?", "a": "Each rule has its validity period and its official source. When a rule behind your figures changes, we email you and the change stays in the public history.", "href": "/reglas", "link": "See the rules"}, {"q": "Can I take my data with me?", "a": "Yes. Download it as JSON or CSV whenever you want, and delete your account from the settings."}],
    rulesTitle: "Every figure has a source",
    rulesBody: "Each rule NEVIO uses is public: its official source, the period it covers and the day it was last checked. No black box.",
    rulesLink: "See the rules",
    pricesTitle: "Free to start",
    pricesBody: "Imports, estimates, invoices and reminders are free. The NEVIO plan adds the AEAT files, document reading, invoice emails and NEVIO AI for 9.90 EUR a month or 99 EUR a year before VAT, with no commitment.",
    pricesLink: "See the prices",
  },
  es: {
    tabTitle: "NEVIO: tus impuestos de autónomo, sin pagar de más",
    createAccount: "Crear cuenta",
    createAnAccount: "Crear una cuenta gratis",
    signIn: "Iniciar sesión",
    demoTab: "Demo",
    seeDemo: "Ver la demo del panel",
    priceLine: "Gratis para empezar. Plan NEVIO por 9,90 EUR al mes o 99 EUR al año, sin permanencia.",
    product: "Para autónomos en España",
    mascotAlt: "El castor de NEVIO, con los brazos cruzados y una sudadera violeta",
    tiles: ["IVA, IRPF y renta", "Cuota y jubilación", "Facturas y tickets", "Plazos y avisos"],
    title: "Facturas, IVA, IRPF y cuota de autónomo. Todo en un sitio, listo para presentar.",
    lede: "NEVIO lee tus movimientos y tus tickets, emite tus facturas, calcula tus modelos 303 y 130 y tu renta, estima tu cuota y tu pensión, te dice cuánto apartar y te avisa antes de cada plazo. Cada cifra lleva su regla oficial.",
    panelEyebrow: "El panel",
    panelTitle: "Tus cifras, de un vistazo",
    panelIntro: "Son las pantallas reales de NEVIO, con las cifras de Ana, una diseñadora autónoma de ejemplo. Con una cuenta, muestran las tuyas.",
    panelOpen: "Abrir esta pantalla en la demo",
    panelTabs: {
      taxes: ["Impuestos", "Lo que cuesta el trimestre, hasta cuándo y de dónde sale cada importe. Cada casilla, a un clic."],
      reta: ["Seguridad Social", "Tu cuota al mes, tu tramo en la escala de 2026 y cómo se calcula tu rendimiento."],
      retirement: ["Jubilación", "Tu pensión pública estimada, lo que cuesta y suma una base más alta, y el IRPF que te ahorra un plan de pensiones."],
      money: ["Movimientos y facturas", "Cada movimiento con su etiqueta, su IVA y su retención; los que hay que revisar resaltan. Lo facturado frente a lo cobrado, en una barra."],
      activity: ["Tu año", "Lo que entra y lo que sale, mes a mes, y en qué se va el dinero."],
    },
    demoEyebrow: "Demo en vivo",
    demoTitle: "¿Cuánto deberías apartar este trimestre?",
    demoIntro: "Escribe lo que has facturado. La respuesta se calcula aquí mismo, con las mismas reglas que la aplicación. No se envía ni se guarda nada.",
    demoMore: "Más calculadoras gratuitas:",
    demoOthers: [
      { label: "Renta para asalariados", href: "/calculadoras/renta" },
      { label: "Cuota de autónomos 2026", href: "/calculadoras/cuota-autonomos" },
      { label: "Modelo 130 del cuarto trimestre", href: "/calculadoras/modelo-130" },
      { label: "Modelo 303", href: "/calculadoras/modelo-303" },
    ],
    rightsTitle: "Lo que NEVIO vigila por ti",
    rightsIntro: "Reglas que es fácil pasar por alto. NEVIO te las señala, con su fuente oficial, y la decisión la tomas tú.",
    rights: [
      {
        title: "¿Trabajas también por cuenta ajena?",
        text: "Si cotizas dos veces durante el año, la Seguridad Social puede deberte una parte.",
        href: "/guias/pluriactividad-autonomo-y-asalariado",
        link: "Cómo funciona el reintegro",
      },
      {
        title: "¿Acabas de darte de alta?",
        text: "Hay una cuota reducida en tus primeros meses, y más tiempo si tus rendimientos siguen bajos.",
        href: "/guias/cuota-reducida-nuevos-autonomos",
        link: "Cuánto dura",
      },
      {
        title: "Deducir el IVA",
        text: "No todo el IVA que pagas se puede deducir. NEVIO te enseña dónde puede ser demasiado, antes de presentar.",
        href: "/guias/iva-deducible-autonomos-limites",
        link: "Los tres límites",
      },
      {
        title: "Todas las reglas, a la vista",
        text: "Cada cifra sale de una regla pública con su fuente oficial y el día en que se revisó.",
        href: "/reglas",
        link: "Ver las reglas",
      },
    ],
    videosEyebrow: "Vídeo",
    videosTitle: "NEVIO en acción",
    videosIntro: "Dos vídeos cortos con las cifras de ejemplo de Ana, diseñadora autónoma en Madrid: su día con NEVIO y, después, un recorrido completo por el panel.",
    videoDayTitle: "Un día en la vida de Ana",
    videoDemoTitle: "La demo completa",
    spotlightLabel: "Vídeo: NEVIO clasifica cuatro movimientos nuevos del banco y los aceptas con un clic.",
    stepsTitle: "Cómo funciona",
    steps: [
      { title: "Importa tus movimientos", text: "Descarga un fichero CSV de tu banco e impórtalo. NEVIO nunca te pide la contraseña del banco." },
      { title: "Acepta la clasificación", text: "NEVIO propone para cada movimiento si es de tu actividad, su categoría y su IVA, y aprende de lo que aceptas. Validas con un clic." },
      { title: "Presenta con las cifras listas", text: "Consulta tus estimaciones y cuánto apartar, descarga el fichero para la Sede de la AEAT y preséntalo tú." },
    ],
    everythingTitle: "Todo lo que hace NEVIO",
    everythingIntro: "Desde el primer movimiento del banco hasta el fichero que presentas. Lo marcado con Plan NEVIO es de pago; todo lo demás es gratis.",
    everything: [{"title": "Tus impuestos", "items": [{"text": "Modelos 303 y 130 calculados desde tus movimientos"}, {"text": "Lo que cuesta el trimestre y los días que quedan, en la primera pantalla"}, {"text": "Cada casilla explicada, con la regla que la rellena"}, {"text": "Fichero oficial para la AEAT, con una última revisión antes de descargarlo", "paid": true}, {"text": "Tu renta 2026 estimada, con tu comunidad autónoma y tu familia"}, {"text": "Renta completa: deducciones, alquileres, ventas de acciones e individual o conjunta"}, {"text": "Si además tienes nómina: tu renta de asalariado y autónomo a la vez"}, {"text": "Tus datos fiscales de la AEAT, pegados en un paso"}, {"text": "Libros registro de IVA e IRPF en el formato de la AEAT", "paid": true}, {"text": "Simulador: ¿y si facturas más o gastas menos?"}, {"text": "Antes del 31 de diciembre: lo que un gasto o un plan de pensiones quita de tu Renta"}, {"text": "Lo que tus clientes ya declaran a Hacienda, comparado con tus cifras"}, {"text": "Las facturas que te faltan, con el correo para pedirlas ya escrito"}, {"text": "Tu tarifa mínima por hora para lo que quieres que te quede"}]}, {"title": "Tu cuota de autónomo", "items": [{"text": "Tu cuota y tu tramo en la escala de 2026, desde tus movimientos"}, {"text": "Base mínima o máxima: lo que cuesta cada una"}, {"text": "La cuota reducida si acabas de darte de alta"}, {"text": "El reintegro si también trabajas por cuenta ajena"}]}, {"title": "Tu jubilación", "items": [{"text": "Tu pensión pública estimada, con las reglas de 2026"}, {"text": "Subir la base o aportar a un plan: lo que cuesta y lo que aporta cada uno"}, {"text": "El IRPF que te ahorra un plan de pensiones de autónomos, hasta 5.750 € al año"}, {"text": "Los planes de autónomos y sus costes, en una lista neutral"}]}, {"title": "Facturas y gastos", "items": [{"text": "Facturas numeradas, con PDF e IVA por línea"}, {"text": "Lo facturado frente a lo cobrado, y cuántos días lleva cada factura sin cobrar"}, {"text": "Cada movimiento clasificado por NEVIO, validado con un clic"}, {"text": "Filtros rápidos, con los movimientos a revisar resaltados"}, {"text": "Rectificativas en su propia serie"}, {"text": "Registros de facturación encadenados, preparados para Veri*Factu"}, {"text": "Envío de facturas por email", "paid": true}, {"text": "Cada factura enlazada con su cobro"}, {"text": "Tickets leídos automáticamente, con el IVA y la retención propuestos", "paid": true}, {"text": "Avisos de lo que puede limitar tu deducción de IVA"}]}, {"title": "Nunca fuera de plazo", "items": [{"text": "Cuánto apartar cada trimestre"}, {"text": "El próximo plazo en cuenta atrás y todo el año en una línea de tiempo"}, {"text": "Calendario fiscal para tu agenda"}, {"text": "Un email 15 y 3 días antes de cada plazo"}, {"text": "Otro email si cambia una regla que afecta a tus cifras"}]}, {"title": "Sin caja negra", "items": [{"text": "Todas las reglas públicas, con su fuente oficial"}, {"text": "El historial de cambios de cada regla"}, {"text": "NEVIO AI responde en una conversación, con tus cifras y el enlace a cada pantalla", "paid": true}, {"text": "Un enlace de solo lectura para tu gestor"}, {"text": "¿Prefieres que un gestor presente por ti? Ayuda T Pymes, gestoría colaboradora, con un 20 % de descuento durante un año"}, {"text": "Descarga o borra tus datos cuando quieras"}]}],
    paidTag: "Plan NEVIO",
    compareTitle: "NEVIO o una gestoría online",
    compareIntro: "Dos formas de llevar tus impuestos. Elige la que encaja contigo.",
    compareHead: ["", "NEVIO", "Una gestoría online"],
    compareRows: [{"label": "Precio", "nevio": "Gratis para empezar, 9,90 € al mes con todo", "other": "Entre 15 y 65 € al mes, según lo que presente"}, {"label": "Permanencia", "nevio": "Ninguna", "other": "A menudo, 3 meses"}, {"label": "Quién presenta", "nevio": "Tú, con el fichero oficial listo para la Sede; o Ayuda T Pymes, gestoría colaboradora, con un 20 % de descuento", "other": "La gestoría"}, {"label": "Cada cálculo explicado", "nevio": "Sí, casilla por casilla, con su fuente", "other": "No siempre"}, {"label": "Facturación", "nevio": "Incluida", "other": "Según el plan"}, {"label": "Jubilación", "nevio": "Pensión estimada y ahorro fiscal de un plan de autónomos", "other": "Rara vez incluida"}, {"label": "Aviso si cambia una regla", "nevio": "Por email", "other": "Depende de la gestoría"}, {"label": "Asesoramiento personal", "nevio": "NEVIO no; Ayuda T Pymes, gestoría colaboradora, con un 20 % de descuento", "other": "Sí"}],
    compareNote: "Precios de gestorías online publicados en 2026, sin IVA. Compara antes de decidir.",
    faqTitle: "Preguntas frecuentes",
    faq: [{"q": "¿NEVIO presenta mis impuestos?", "a": "No. NEVIO prepara el fichero oficial de tus modelos 303 y 130. Lo importas en la Sede de la AEAT, lo revisas y lo firmas tú, en unos minutos. Si prefieres que un gestor presente por ti, Ayuda T Pymes, gestoría colaboradora, lo hace con un 20 % de descuento durante un año, en español o en inglés (el asesoramiento en inglés, por escrito). O da a tu propio gestor un enlace de solo lectura a tus cifras.", "href": "/guias/presentar-modelo-303-con-fichero", "link": "Cómo presentar con el fichero"}, {"q": "¿Hay app para el móvil?", "a": "Sí. NEVIO se instala en tu móvil desde el navegador, sin tienda de apps: haces foto a un ticket, le compartes un PDF desde tus otras apps (Android) y ves lo que debes apartar nada más abrir."}, {"q": "¿Tengo que conectar mi banco?", "a": "No. Descargas un fichero CSV de tu banco y lo importas: NEVIO reconoce las columnas de la mayoría de bancos. Nunca te pide la contraseña del banco, y propone cómo clasificar cada movimiento."}, {"q": "¿Sustituye a un asesor fiscal?", "a": "No. NEVIO calcula con reglas oficiales y te explica cada cifra, pero no da asesoramiento fiscal. Si tu caso es complejo, consulta a un asesor antes de presentar."}, {"q": "¿Qué cubre hoy?", "a": "El ejercicio 2026 en España: el IVA (Modelo 303), los pagos fraccionados del IRPF (Modelo 130), los libros registro, la cuota de autónomos, tu renta con deducciones, alquileres y nómina si la tienes, y tu pensión pública. Las reglas de 2027 se añaden cuando se publican oficialmente."}, {"q": "¿Qué es gratis y qué es de pago?", "a": "La importación, las estimaciones, las facturas, los recordatorios y las calculadoras son gratis. El plan NEVIO, 9,90 € al mes sin IVA y sin permanencia, añade los ficheros para la AEAT, la lectura de tickets, el envío de facturas por email y NEVIO AI.", "href": "/precios", "link": "Ver los precios"}, {"q": "¿Qué pasa si cambia una ley?", "a": "Cada regla tiene su periodo de validez y su fuente oficial. Cuando cambia una regla que afecta a tus cifras, te avisamos por email y el cambio queda en el historial público.", "href": "/reglas", "link": "Ver las reglas"}, {"q": "¿Puedo llevarme mis datos?", "a": "Sí. Puedes descargarlos en JSON o CSV cuando quieras, y borrar tu cuenta desde los ajustes."}],
    rulesTitle: "Cada cifra tiene su fuente",
    rulesBody: "Cada regla que usa NEVIO es pública: su fuente oficial, el periodo que cubre y el día en que se revisó. Sin caja negra.",
    rulesLink: "Ver las reglas",
    pricesTitle: "Gratis para empezar",
    pricesBody: "La importación, las estimaciones, las facturas y los recordatorios son gratis. El plan NEVIO añade los ficheros para la AEAT, la lectura de documentos, el envío de facturas y NEVIO AI por 9,90 EUR al mes o 99 EUR al año sin IVA, sin permanencia.",
    pricesLink: "Ver los precios",
  },
};
