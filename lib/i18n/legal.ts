import type { UiLocale } from "@/lib/i18n/locale";
import type { LegalOwner } from "@/lib/legal/owner";

export type LegalSection = { title: string; paragraphs?: readonly string[]; items?: readonly string[] };

export type LegalText = {
  privacyTitle: string;
  legalTitle: string;
  privacyLink: string;
  legalLink: string;
  termsTitle: string;
  termsLink: string;
  helpLink: string;
  home: string;
  updated: (date: string) => string;
  draft: string;
  missing: string;
  ownerLabels: { name: string; taxId: string; address: string; email: string };
  privacy: (owner: LegalOwner) => readonly LegalSection[];
  legal: () => readonly LegalSection[];
  terms: (owner: LegalOwner) => readonly LegalSection[];
};

export const legalText: Record<UiLocale, LegalText> = {
  en: {
    privacyTitle: "Privacy policy",
    legalTitle: "Legal notice",
    privacyLink: "Privacy",
    legalLink: "Legal notice",
    termsTitle: "Terms of sale",
    termsLink: "Terms of sale",
    helpLink: "Help",
    home: "Back to home",
    updated: (date) => `Last updated: ${date}`,
    draft: "Draft. The details of the person responsible are not filled in yet. NEVIO is in a test phase and does not accept real users.",
    missing: "Not filled in yet",
    ownerLabels: { name: "Responsible", taxId: "Tax ID", address: "Address", email: "Contact" },
    privacy: (owner) => [
      {
        title: "What NEVIO stores",
        items: [
          "Your account: email address. Your password is stored only in protected form by the sign-in service.",
          "Your profile: display name, language, country of residence, tax jurisdiction, currency and time zone.",
          "Your professional situation, as you enter it: employer name, type and dates of employment, gross annual income, description and name of your activity, registration status and dates, VAT registration.",
          "The bank data you import: account name, the last four IBAN digits if you enter them, and each movement of your CSV files (dates, amounts, descriptions, balance, and the original line).",
          "What you add to them: categories, rules, business or personal marks, VAT and withholding details.",
          "The documents you upload (invoices and receipts) and the movement each one is attached to.",
          "If you create invoices in NEVIO: your name, NIF, address and payment details, the name, tax number and address of each client, the invoices themselves, the movement that paid each one, and the addresses you sent them to by email.",
          "For NEVIO AI: the date you turned it on and how many questions you asked each day. Not the questions, not the answers.",
        ],
      },
      {
        title: "What NEVIO does not collect",
        items: [
          "Your bank credentials. NEVIO does not connect to your bank.",
          "Payment card data or images of identity documents.",
          "Your NIF for the AEAT file. You type it for each download, it goes into that file only and is not stored. It is stored only if you save it yourself to create invoices.",
          "Advertising data, or analytics data about you. NEVIO counts how many times its public pages are opened and from which site or campaign visitors arrive. These counts carry no cookie, no identifier and no IP address, so they cannot be tied to a person. NEVIO uses only the cookies needed to keep you signed in.",
        ],
      },
      {
        title: "Why, and on what basis",
        items: [
          "To provide the service you signed up for: organizing your movements and calculating estimates. Basis: the contract with you.",
          "To answer with NEVIO AI and to read your documents. Basis: your consent, given separately for each on its page, which you can withdraw there at any time.",
          "To keep the service secure and meet legal obligations.",
        ],
        paragraphs: ["NEVIO takes no automated decision that has legal effects on you. Tax figures are estimates you check yourself."],
      },
      {
        title: "NEVIO AI",
        paragraphs: [
          "NEVIO AI is off until you turn it on. When it is on, each question you ask is sent to OpenAI with a summary of your figures: totals of the year, your estimates, whether you are salaried, self-employed and registered for VAT, and the next filing dates.",
          "Never sent: your name, your email, your business name, bank descriptions, account names, IBAN digits, single movements, or your files.",
          "NEVIO asks OpenAI not to store the request and keeps no question or answer itself. OpenAI handles the request under its own terms.",
        ],
      },
      {
        title: "Document reading",
        paragraphs: [
          "Document reading is off until you turn it on, separately from NEVIO AI. When it is on and you press the button on a document, that whole file is sent to OpenAI to transcribe its figures: date, base, VAT, withholding and total.",
          "The file is sent as it is, so it can show names, addresses and tax identifiers of you and of your clients or suppliers. Only the documents you choose are sent, one at a time.",
          "NEVIO asks OpenAI not to store the request. What was read is shown to you and is saved only when you apply it to the movement.",
        ],
      },
      {
        title: "Gmail, if you connect it",
        paragraphs: [
          "Connecting Gmail is optional and off until you do it. NEVIO asks Google for read access only: it cannot send, change or delete anything in your mailbox.",
          "When you press the search button, NEVIO searches your mailbox for emails with a PDF attached that name the suppliers of your business payments with no invoice, and shows you the sender, the subject, the date and the file name of what it finds. A PDF is copied into your NEVIO documents only when you confirm it. Nothing else from your mailbox is stored.",
          "The access is kept encrypted. You can disconnect Gmail at any time from Documents, which withdraws the access at Google and deletes it from NEVIO.",
          "NEVIO's use of information received from Google APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements. Your Gmail data is not used for advertising, is not transferred to anyone else and is not used to train AI models.",
        ],
      },
      {
        title: "Who processes your data for NEVIO",
        items: [
          `Supabase: database, sign-in and file storage${owner.dataRegion.trim() ? `, in ${owner.dataRegion.trim()}` : ""}.`,
          "Vercel: hosting of the website.",
          "Resend: account emails, such as confirmation and password reset, the invoices you choose to send by email, with the address you send them to, and the filing reminders if you turn them on.",
          "Stripe: subscription payments for the NEVIO plan, if you subscribe. Card details stay with Stripe.",
          "OpenAI: only when NEVIO AI or document reading is on, as described above.",
          "Google: only if you connect Gmail, to search it for your invoices, as described above.",
        ],
        paragraphs: ["Some of these providers are based in the United States or may process data there. Your data is not sold and is not shared with anyone else."],
      },
      {
        title: "How long",
        items: [
          "As long as your account exists. An active account is not purged.",
          "A movement, an import or a document you delete is erased at once.",
          "When you ask to delete your account, it stays usable for 30 days in case you change your mind. Then the account, its data and its files are erased.",
          "Erased data leaves the provider's backups when those backups expire.",
        ],
        paragraphs: ["Spanish law asks you to keep your own tax records for several years. Download your data before you delete your account."],
      },
      {
        title: "Your rights",
        paragraphs: [
          "You can access, correct, delete and take away your data, limit or object to its use, and withdraw a consent.",
          "In the app: Settings lets you correct your details, download all your data (JSON and CSV) and delete your account. The NEVIO AI page lets you withdraw that consent.",
          `For anything else, write to ${owner.email.trim() || "the contact address above"}. You can also complain to the Spanish data protection authority (AEPD, www.aepd.es).`,
        ],
      },
      {
        title: "Security",
        items: [
          "Each account can read only its own rows and files. This is enforced in the database, not only in the pages.",
          "Connections are encrypted. Files are in private storage and are served only after a session check.",
          "Technical logs contain no amounts, bank descriptions or document contents.",
        ],
      },
      { title: "Minors", paragraphs: ["NEVIO is for adults who work or run an activity. It is not meant for people under 18."] },
      { title: "Changes", paragraphs: ["If this policy changes in a way that matters, the date above changes and you are told in the app."] },
    ],
    terms: (owner) => [
      {
        title: "Who sells",
        paragraphs: [`The NEVIO plan is sold by ${owner.name}, tax ID ${owner.taxId}, ${owner.address}. Contact: ${owner.email}.`],
      },
      {
        title: "What you buy",
        items: [
          "The NEVIO plan adds four features to the free plan: the files ready to import on the AEAT site, the automatic reading of invoices and receipts, the sending of invoices by email, and NEVIO AI.",
          "NEVIO is software. Its tax figures are estimates. It files nothing for you and gives no legal, tax or investment advice. You check every figure before you file.",
        ],
      },
      {
        title: "Price and payment",
        items: [
          "9.90 EUR a month, or 99 EUR a year. These prices do not include VAT, which is added at the rate that applies.",
          "You pay in advance for each period, by the payment method you give to Stripe, our payment provider. NEVIO never sees your card number.",
          "The subscription renews by itself at the end of each period, at the price then in force, until you cancel it.",
          "You get an invoice for each payment, with the tax details you entered.",
        ],
      },
      {
        title: "No commitment, and how to cancel",
        items: [
          "You can cancel at any time from Settings, with the button that opens your subscription.",
          "After you cancel, the paid features stay open until the end of the period you already paid for. That period is not refunded, except in the case below.",
        ],
      },
      {
        title: "Right to withdraw within 14 days",
        items: [
          "You can withdraw from your first subscription within 14 calendar days of buying it, without giving a reason.",
          `Write to ${owner.email} from the address of your account and say that you withdraw. You can also cancel in Settings and then write to us.`,
          "We refund the whole payment within 14 days of your message, by the payment method you used.",
        ],
      },
      {
        title: "Changes of price or of content",
        items: [
          "If the price changes, we tell you by email at least 30 days before your next renewal. You can cancel before it applies.",
          "A feature of the plan can change. If one is removed, you can cancel and ask for the refund of the time you have not used.",
        ],
      },
      {
        title: "Availability and liability",
        items: [
          "We work to keep NEVIO available and correct, without promising that it never fails. Tax rules change, and a rule can be wrong or late: each one shows its source and the day it was checked.",
          "You remain responsible for your returns, your invoices and your payments to the authorities.",
          "As far as the law allows, our liability for the paid plan is limited to what you paid in the twelve months before the damage. Nothing here limits the rights the law gives to consumers.",
        ],
      },
      {
        title: "Law and disputes",
        paragraphs: ["Spanish law applies. If you are a consumer, the courts of your place of residence are competent. Write to us first: most problems are settled by a message."],
      },
    ],
    legal: () => [
      {
        title: "What NEVIO is",
        paragraphs: [
          "NEVIO is a tool that organizes the bank movements you import and calculates estimates for self-employed people in Spain.",
          "NEVIO is not a tax adviser, files nothing with the AEAT or the Seguridad Social, and pays nothing for you.",
        ],
      },
      {
        title: "Estimates, not advice",
        paragraphs: [
          "Every tax or contribution figure is an estimate from the data you entered and from rules that are listed with their sources. It can be wrong or incomplete.",
          "You remain responsible for your returns. Check with a qualified asesor before you file or pay.",
        ],
      },
      { title: "Your account", paragraphs: ["Keep your password private and enter only data you have the right to use. You can leave at any time and take your data with you."] },
      { title: "Content", paragraphs: ["The NEVIO name, design and texts belong to the person responsible named above. Your data stays yours."] },
      { title: "Applicable law", paragraphs: ["This site is operated from Spain and Spanish law applies."] },
    ],
  },
  es: {
    privacyTitle: "Política de privacidad",
    legalTitle: "Aviso legal",
    privacyLink: "Privacidad",
    legalLink: "Aviso legal",
    termsTitle: "Condiciones de venta",
    termsLink: "Condiciones de venta",
    helpLink: "Ayuda",
    home: "Volver al inicio",
    updated: (date) => `Última actualización: ${date}`,
    draft: "Borrador. Los datos del responsable aún no están completados. NEVIO está en fase de prueba y no admite usuarios reales.",
    missing: "Pendiente de completar",
    ownerLabels: { name: "Responsable", taxId: "NIF", address: "Dirección", email: "Contacto" },
    privacy: (owner) => [
      {
        title: "Qué guarda NEVIO",
        items: [
          "Tu cuenta: dirección de correo. Tu contraseña solo se guarda de forma protegida en el servicio de inicio de sesión.",
          "Tu perfil: nombre visible, idioma, país de residencia, jurisdicción fiscal, moneda y zona horaria.",
          "Tu situación profesional, tal como la indicas: nombre del empleador, tipo y fechas del empleo, ingresos brutos anuales, descripción y nombre de tu actividad, situación y fechas de alta, alta en IVA.",
          "Los datos bancarios que importas: nombre de la cuenta, los cuatro últimos dígitos del IBAN si los indicas y cada movimiento de tus archivos CSV (fechas, importes, conceptos, saldo y la línea original).",
          "Lo que añades: categorías, reglas, marcas de actividad o personal, datos de IVA y retención.",
          "Los documentos que subes (facturas y tickets) y el movimiento al que está asociado cada uno.",
          "Si creas facturas en NEVIO: tu nombre, NIF, dirección y datos de pago, el nombre, número fiscal y dirección de cada cliente, las propias facturas, el movimiento con el que se cobró cada una y las direcciones a las que las enviaste por email.",
          "Para NEVIO AI: la fecha en que lo activaste y cuántas preguntas hiciste cada día. Ni las preguntas ni las respuestas.",
        ],
      },
      {
        title: "Qué no recoge NEVIO",
        items: [
          "Tus claves del banco. NEVIO no se conecta a tu banco.",
          "Datos de tarjetas de pago ni imágenes de documentos de identidad.",
          "Tu NIF para el fichero de la AEAT. Lo escribes en cada descarga, solo va en ese fichero y no se guarda. Solo se guarda si lo registras tú para crear facturas.",
          "Datos de publicidad ni datos de analítica sobre ti. NEVIO cuenta cuántas veces se abren sus páginas públicas y desde qué sitio o campaña llegan las visitas. Esos recuentos no llevan cookie, identificador ni dirección IP, así que no se pueden asociar a una persona. NEVIO solo usa las cookies necesarias para mantener tu sesión.",
        ],
      },
      {
        title: "Para qué y con qué base",
        items: [
          "Para prestar el servicio que contrataste: organizar tus movimientos y calcular estimaciones. Base: el contrato contigo.",
          "Para responder con NEVIO AI y para leer tus documentos. Base: tu consentimiento, que das por separado en cada página y puedes retirar allí en cualquier momento.",
          "Para mantener el servicio seguro y cumplir obligaciones legales.",
        ],
        paragraphs: ["NEVIO no toma decisiones automatizadas con efectos jurídicos sobre ti. Las cifras fiscales son estimaciones que tú compruebas."],
      },
      {
        title: "NEVIO AI",
        paragraphs: [
          "NEVIO AI está desactivado hasta que lo actives. Cuando está activado, cada pregunta que haces se envía a OpenAI con un resumen de tus cifras: totales del año, tus estimaciones, si trabajas por cuenta ajena, por cuenta propia y si estás dado de alta en IVA, y las próximas fechas de presentación.",
          "No se envía nunca: tu nombre, tu correo, el nombre de tu actividad, conceptos del banco, nombres de cuentas, dígitos del IBAN, movimientos sueltos ni tus archivos.",
          "NEVIO pide a OpenAI que no almacene la petición y no guarda ninguna pregunta ni respuesta. OpenAI trata la petición según sus propias condiciones.",
        ],
      },
      {
        title: "Lectura de documentos",
        paragraphs: [
          "La lectura de documentos está desactivada hasta que la actives, aparte de NEVIO AI. Cuando está activada y pulsas el botón en un documento, ese archivo completo se envía a OpenAI para transcribir sus cifras: fecha, base, IVA, retención y total.",
          "El archivo se envía tal cual, así que puede mostrar nombres, direcciones y NIF tuyos y de tus clientes o proveedores. Solo se envían los documentos que eliges, de uno en uno.",
          "NEVIO pide a OpenAI que no almacene la petición. Lo leído se te muestra y solo se guarda cuando lo aplicas al movimiento.",
        ],
      },
      {
        title: "Gmail, si lo conectas",
        paragraphs: [
          "Conectar Gmail es opcional y está desactivado hasta que lo hagas. NEVIO pide a Google un acceso de solo lectura: no puede enviar, cambiar ni borrar nada en tu buzón.",
          "Cuando pulsas el botón de búsqueda, NEVIO busca en tu buzón los correos con un PDF adjunto que nombran a los proveedores de tus pagos de actividad sin factura, y te muestra el remitente, el asunto, la fecha y el nombre del archivo de lo que encuentra. Un PDF solo se copia a tus documentos de NEVIO cuando lo confirmas. No se guarda nada más de tu buzón.",
          "El acceso se guarda cifrado. Puedes desconectar Gmail cuando quieras desde Documentos: se retira el acceso en Google y se borra de NEVIO.",
          "El uso que NEVIO hace de la información recibida de las API de Google cumple la Política de datos de usuario de los servicios de API de Google, incluidos los requisitos de uso limitado. Tus datos de Gmail no se usan para publicidad, no se transfieren a nadie más y no se usan para entrenar modelos de IA.",
        ],
      },
      {
        title: "Quién trata tus datos por cuenta de NEVIO",
        items: [
          `Supabase: base de datos, inicio de sesión y almacenamiento de archivos${owner.dataRegion.trim() ? `, en ${owner.dataRegion.trim()}` : ""}.`,
          "Vercel: alojamiento del sitio web.",
          "Resend: correos de la cuenta, como la confirmación y el cambio de contraseña, las facturas que decides enviar por email, con la dirección a la que las envías, y los recordatorios de plazos si los activas.",
          "Stripe: los pagos de la suscripción al plan NEVIO, si te suscribes. Los datos de la tarjeta se quedan en Stripe.",
          "OpenAI: solo cuando NEVIO AI o la lectura de documentos están activados, como se describe arriba.",
          "Google: solo si conectas Gmail, para buscar en él tus facturas, como se describe arriba.",
        ],
        paragraphs: ["Algunos de estos proveedores tienen sede en Estados Unidos o pueden tratar datos allí. Tus datos no se venden ni se comparten con nadie más."],
      },
      {
        title: "Cuánto tiempo",
        items: [
          "Mientras exista tu cuenta. Una cuenta activa no se purga.",
          "Un movimiento, una importación o un documento que eliminas se borra en el momento.",
          "Cuando pides eliminar tu cuenta, sigue utilizable 30 días por si cambias de opinión. Después se borran la cuenta, sus datos y sus archivos.",
          "Los datos borrados desaparecen de las copias de seguridad del proveedor cuando esas copias caducan.",
        ],
        paragraphs: ["La ley española te pide conservar tus propios justificantes fiscales durante varios años. Descarga tus datos antes de eliminar tu cuenta."],
      },
      {
        title: "Tus derechos",
        paragraphs: [
          "Puedes acceder a tus datos, rectificarlos, suprimirlos y llevártelos, limitar u oponerte a su uso y retirar un consentimiento.",
          "En la aplicación: Ajustes te permite corregir tus datos, descargar todos tus datos (JSON y CSV) y eliminar tu cuenta. La página de NEVIO AI te permite retirar ese consentimiento.",
          `Para cualquier otra cosa, escribe a ${owner.email.trim() || "la dirección de contacto indicada arriba"}. También puedes reclamar ante la Agencia Española de Protección de Datos (AEPD, www.aepd.es).`,
        ],
      },
      {
        title: "Seguridad",
        items: [
          "Cada cuenta solo puede leer sus propias filas y archivos. Esto se aplica en la base de datos, no solo en las páginas.",
          "Las conexiones van cifradas. Los archivos están en un almacenamiento privado y solo se sirven tras comprobar la sesión.",
          "Los registros técnicos no contienen importes, conceptos bancarios ni contenido de documentos.",
        ],
      },
      { title: "Menores", paragraphs: ["NEVIO es para personas adultas que trabajan o ejercen una actividad. No está pensado para menores de 18 años."] },
      { title: "Cambios", paragraphs: ["Si esta política cambia de forma relevante, cambia la fecha de arriba y se te avisa en la aplicación."] },
    ],
    terms: (owner) => [
      {
        title: "Quién vende",
        paragraphs: [`El plan NEVIO lo vende ${owner.name}, NIF ${owner.taxId}, ${owner.address}. Contacto: ${owner.email}.`],
      },
      {
        title: "Qué contratas",
        items: [
          "El plan NEVIO añade cuatro funciones al plan gratuito: los ficheros listos para importar en la Sede de la AEAT, la lectura automática de facturas y tickets, el envío de facturas por email y NEVIO AI.",
          "NEVIO es un programa. Sus cifras fiscales son estimaciones. No presenta nada por ti y no ofrece asesoramiento legal, fiscal ni de inversión. Revisas cada cifra antes de presentar.",
        ],
      },
      {
        title: "Precio y pago",
        items: [
          "9,90 EUR al mes, o 99 EUR al año. Estos precios no incluyen el IVA, que se añade al tipo que corresponda.",
          "Pagas por adelantado cada periodo, con el medio de pago que indiques a Stripe, nuestro proveedor de pagos. NEVIO nunca ve el número de tu tarjeta.",
          "La suscripción se renueva sola al final de cada periodo, al precio vigente en ese momento, hasta que la canceles.",
          "Recibes una factura por cada pago, con los datos fiscales que hayas indicado.",
        ],
      },
      {
        title: "Sin permanencia, y cómo cancelar",
        items: [
          "Puedes cancelar en cualquier momento desde Ajustes, con el botón que abre tu suscripción.",
          "Después de cancelar, las funciones de pago siguen abiertas hasta el final del periodo que ya has pagado. Ese periodo no se reembolsa, salvo en el caso siguiente.",
        ],
      },
      {
        title: "Derecho de desistimiento en 14 días",
        items: [
          "Puedes desistir de tu primera suscripción en los 14 días naturales siguientes a la contratación, sin dar ningún motivo.",
          `Escribe a ${owner.email} desde la dirección de tu cuenta y di que desistes. También puedes cancelar en Ajustes y escribirnos después.`,
          "Te devolvemos el pago completo en los 14 días siguientes a tu mensaje, por el mismo medio de pago.",
        ],
      },
      {
        title: "Cambios de precio o de contenido",
        items: [
          "Si cambia el precio, te avisamos por email al menos 30 días antes de tu próxima renovación. Puedes cancelar antes de que se aplique.",
          "Una función del plan puede cambiar. Si se elimina alguna, puedes cancelar y pedir la devolución del tiempo que no hayas usado.",
        ],
      },
      {
        title: "Disponibilidad y responsabilidad",
        items: [
          "Trabajamos para que NEVIO esté disponible y sea correcto, sin prometer que nunca falle. Las reglas fiscales cambian, y una regla puede estar equivocada o llegar tarde: cada una muestra su fuente y el día en que se revisó.",
          "Sigues siendo responsable de tus declaraciones, tus facturas y tus pagos a las administraciones.",
          "En la medida en que la ley lo permita, nuestra responsabilidad por el plan de pago se limita a lo que hayas pagado en los doce meses anteriores al daño. Nada de esto limita los derechos que la ley reconoce a los consumidores.",
        ],
      },
      {
        title: "Ley aplicable y conflictos",
        paragraphs: ["Se aplica la ley española. Si eres consumidor, son competentes los tribunales de tu lugar de residencia. Escríbenos primero: la mayoría de los problemas se resuelven con un mensaje."],
      },
    ],
    legal: () => [
      {
        title: "Qué es NEVIO",
        paragraphs: [
          "NEVIO es una herramienta que organiza los movimientos bancarios que importas y calcula estimaciones para autónomos en España.",
          "NEVIO no es una asesoría fiscal, no presenta nada ante la AEAT ni la Seguridad Social y no paga nada por ti.",
        ],
      },
      {
        title: "Estimaciones, no asesoramiento",
        paragraphs: [
          "Cada cifra de impuestos o cotizaciones es una estimación a partir de los datos que has indicado y de reglas que se muestran con sus fuentes. Puede ser incorrecta o incompleta.",
          "Sigues siendo responsable de tus declaraciones. Consulta a un asesor cualificado antes de presentar o pagar.",
        ],
      },
      { title: "Tu cuenta", paragraphs: ["Mantén tu contraseña en privado e introduce solo datos que tengas derecho a usar. Puedes irte en cualquier momento y llevarte tus datos."] },
      { title: "Contenidos", paragraphs: ["El nombre, el diseño y los textos de NEVIO pertenecen al responsable indicado arriba. Tus datos siguen siendo tuyos."] },
      { title: "Ley aplicable", paragraphs: ["Este sitio se gestiona desde España y se aplica la ley española."] },
    ],
  },
};
