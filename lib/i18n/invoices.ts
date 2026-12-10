import type { UiLocale } from "@/lib/i18n/locale";

type Field = "legalName" | "taxId" | "address" | "postalCode" | "city" | "country" | "paymentNote";

export type InvoicesText = {
  eyebrow: string;
  title: string;
  intro: string;
  notVerifactu: string;
  /** Why an invoice belongs to the quarter it was issued in, not the quarter it was paid. */
  devengo: { title: string; body: string };
  loadFailed: string;
  issuerTitle: string;
  issuerIntro: string;
  clientsTitle: string;
  clientsEmpty: string;
  addClient: string;
  fields: Record<Field, string>;
  hints: { taxIdIssuer: string; taxIdClient: string; country: string; paymentNote: string };
  save: string;
  saving: string;
  saved: string;
  vies: Record<"valid" | "invalid" | "unavailable", string>;
  delete: string;
  partyErrors: Record<Field | "duplicate" | "save", string>;
  totals: {
    title: (year: number) => string;
    invoiced: string;
    collected: string;
    pending: string;
    note: string;
    pendingNote: (count: number, since: string) => string;
    allPaid: string;
  };
  listTitle: string;
  listEmpty: string;
  newInvoice: string;
  needSetup: string;
  thNumber: string;
  thDate: string;
  thClient: string;
  thTotal: string;
  thPayable: string;
  rectifyingTag: string;
  email: {
    title: string;
    intro: string;
    recipient: string;
    message: string;
    messageHint: string;
    send: string;
    sending: string;
    done: string;
    sentTo: (recipient: string, date: string) => string;
    downloadPdf: string;
    subject: (kind: string, label: string, issuer: string) => string;
    body: (parts: { kind: string; label: string; issuer: string; payable: string; message: string }) => string;
    errors: Record<"recipient" | "unavailable" | "limit" | "send" | "save" | "plan", string>;
  };
  payments: {
    thStatus: string;
    paid: (date: string) => string;
    pending: string;
    title: string;
    intro: string;
    sure: string;
    choose: string;
    movement: (date: string, description: string) => string;
    confirm: string;
    confirmAll: (count: number) => string;
    working: string;
    paidBy: (date: string, description: string) => string;
    unlink: string;
    errors: Record<"mismatch" | "taken" | "save", string>;
  };
  open: string;
  duplicate: string;
  duplicateHint: string;
  form: {
    title: string;
    intro: string;
    client: string;
    chooseClient: string;
    issueDate: string;
    dateHint: string;
    linesTitle: string;
    description: string;
    quantity: string;
    unitPrice: string;
    addLine: string;
    removeLine: string;
    vat: string;
    withholding: string;
    legalNote: string;
    legalNoteHint: string;
    preview: string;
    previewPending: string;
    issue: string;
    issuing: string;
    warning: string;
    back: string;
    reason: string;
    reasonHint: string;
    rectifyDateHint: string;
    rectifyLinesHint: string;
    issueRectifying: string;
    rectifyTitle: (label: string) => string;
    rectifyIntro: string;
    errors: Record<"no-lines" | "too-many-lines" | "description" | "quantity" | "price" | "vat" | "withholding" | "date" | "amount" | "client" | "issuer" | "note" | "order" | "reason" | "original" | "save", string>;
    lineError: (line: number, message: string) => string;
  };
  doc: {
    invoice: string;
    rectifying: string;
    rectifies: (label: string, date: string) => string;
    reason: string;
    rectify: string;
    rectifiedBy: string;
    number: string;
    date: string;
    issuer: string;
    client: string;
    taxId: string;
    euVatNumber: string;
    description: string;
    quantity: string;
    unitPrice: string;
    amount: string;
    base: string;
    vatColumn: string;
    vatOn: (percent: number, base: string) => string;
    noVatOn: (base: string) => string;
    withholding: (percent: number) => string;
    total: string;
    payable: string;
    print: string;
    back: string;
    notFound: string;
    deleteTitle: string;
    deleteNote: string;
    deleteConfirm: string;
    deleteErrors: Record<"not-last" | "save", string>;
  };
};

export const invoicesText: Record<UiLocale, InvoicesText> = {
  en: {
    eyebrow: "Billing",
    title: "Invoices",
    intro: "Create the invoices you send to your clients. NEVIO numbers them in order, calculates VAT and withholding with fixed rules, and gives you a page to print or save as PDF.",
    notVerifactu: "NEVIO chains every invoice to the one before it with its hash, as the anti-fraud law asks. It does not yet send the records to the AEAT and prints no QR code: that part comes before 6 October 2028. Check with your asesor that this fits your obligations.",
    devengo: {
      title: "An invoice counts for VAT the day you issue it",
      body:
        "Not the day the client pays. An invoice issued on 21 November is in the fourth quarter even if it is still unpaid in January, and NEVIO places it there in your Modelo 303. Counting invoices when the money arrives is the mistake that costs self-employed people the most, because a quarter can close with VAT owed on money not yet received.",
    },
    loadFailed: "Your invoices could not be read. Reload the page.",
    issuerTitle: "Your details",
    issuerIntro: "Printed on every new invoice. An invoice already issued keeps the details it was issued with.",
    clientsTitle: "Clients",
    clientsEmpty: "No client yet.",
    addClient: "Add the client",
    fields: { legalName: "Name or company name", taxId: "NIF", address: "Address", postalCode: "Postal code", city: "City", country: "Country", paymentNote: "Payment details" },
    hints: {
      taxIdIssuer: "Your DNI or NIE, for example 12345678Z.",
      taxIdClient: "NIF, CIF or foreign VAT number, without spaces.",
      country: "Two letters, for example ES.",
      paymentNote: "Optional. For example your IBAN and the payment term. Printed at the bottom of the invoice.",
    },
    save: "Save",
    saving: "Saving…",
    saved: "Saved.",
    vies: {
      valid: "EU VAT number checked in VIES: valid. Invoices to this client without VAT will carry the reverse charge mention and both EU VAT numbers.",
      invalid: "VIES does not recognise this EU VAT number. Check it with your client before invoicing without VAT.",
      unavailable: "VIES did not answer, so the EU VAT number could not be checked. Try again later on the VIES site.",
    },
    delete: "Delete",
    partyErrors: {
      legalName: "Write the name, 2 to 120 characters.",
      taxId: "That tax number is not valid. Check the digits and the letter.",
      address: "Write the address.",
      postalCode: "Write the postal code.",
      city: "Write the city.",
      country: "Write the country with two letters, for example ES.",
      paymentNote: "The payment details are too long.",
      duplicate: "You already have a client with that tax number.",
      save: "It could not be saved. Try again.",
    },
    totals: {
      title: (year) => `Your invoices in ${year}`,
      invoiced: "Invoiced",
      collected: "Collected",
      pending: "Still owed",
      note: "Amounts to collect: with VAT and minus the withholding. Counting only, not a tax figure.",
      pendingNote: (count, since) =>
        count === 1 ? `1 invoice is still unpaid, the oldest issued on ${since}.` : `${count} invoices are still unpaid, the oldest issued on ${since}.`,
      allPaid: "Every invoice of the year is paid.",
    },
    listTitle: "Issued invoices",
    listEmpty: "No invoice yet.",
    newInvoice: "New invoice",
    needSetup: "Save your details and add a client first.",
    thNumber: "Number",
    thDate: "Date",
    thClient: "Client",
    thTotal: "Total",
    thPayable: "To receive",
    rectifyingTag: "Rectifying",
    email: {
      title: "Send by email",
      intro: "NEVIO sends the invoice as a PDF to the address you write. The message goes out from NEVIO in your name, and your client's reply comes to your own address.",
      recipient: "Your client's email",
      message: "Message",
      messageHint: "Optional. Added to the email, above your name.",
      send: "Send the invoice",
      sending: "Sending…",
      done: "Sent.",
      sentTo: (recipient, date) => `Sent to ${recipient} on ${date}`,
      downloadPdf: "Download the PDF",
      subject: (kind, label, issuer) => `${kind} ${label} from ${issuer}`,
      body: ({ kind, label, issuer, payable, message }) =>
        [`Hello,`, `Please find attached ${kind.toLowerCase()} ${label} from ${issuer}, for ${payable}.`, ...(message ? [message] : []), `Kind regards,\n${issuer}`, `Sent with NEVIO on behalf of ${issuer}. Reply to this email to write to them directly.`].join("\n\n"),
      errors: {
        recipient: "That email address is not valid.",
        unavailable: "Sending by email is not available yet. Download the PDF and send it yourself.",
        limit: "You reached the limit of emails for today. Try again tomorrow, or download the PDF.",
        send: "The email could not be sent. Check the address and try again.",
        save: "The email could not be sent. Try again.",
        plan: "Sending by email is part of the NEVIO plan. Subscribe in Settings, or download the PDF and send it yourself.",
      },
    },
    payments: {
      thStatus: "Payment",
      paid: (date) => `Paid on ${date}`,
      pending: "Pending",
      title: "Payments found in your movements",
      intro: "NEVIO compares each pending invoice with the money received in your imported movements: same amount to the cent, dated on or after the invoice. Nothing is linked until you confirm.",
      sure: "One movement fits, and it fits no other invoice.",
      choose: "Several movements fit, or the movement fits several invoices. Choose.",
      movement: (date, description) => `${date} · ${description}`,
      confirm: "Confirm the payment",
      confirmAll: (count) => `Confirm the ${count} sure payments`,
      working: "Saving…",
      paidBy: (date, description) => `Paid by the movement of ${date}: ${description}`,
      unlink: "Remove the link",
      errors: {
        mismatch: "A movement no longer fits its invoice (amount or date). Nothing was linked for it.",
        taken: "That movement already pays another invoice.",
        save: "The payment could not be saved. Try again.",
      },
    },
    open: "Open",
    duplicate: "New one like this",
    duplicateHint: "Starts a new invoice with the same client, lines and note. Today's date, its own number.",
    form: {
      title: "New invoice",
      intro: "The number is assigned when you issue it. An issued invoice cannot be edited.",
      client: "Client",
      chooseClient: "Choose a client",
      issueDate: "Issue date",
      dateHint: "In 2026 or 2027, and not before your last invoice.",
      linesTitle: "Lines",
      description: "Description",
      quantity: "Quantity",
      unitPrice: "Unit price without VAT",
      addLine: "Add a line",
      removeLine: "Remove",
      vat: "VAT",
      withholding: "Income tax withholding (IRPF)",
      legalNote: "Legal mention",
      legalNoteHint: "Required when a line has no VAT: write why, for example the article of the exemption. For a business client in another EU country, NEVIO adds the reverse charge mention itself. Optional otherwise.",
      preview: "Totals",
      previewPending: "Fill in a line to see the totals.",
      issue: "Issue the invoice",
      issuing: "Issuing…",
      warning: "Check everything before you issue: the invoice takes the next number and cannot be changed.",
      back: "Back to invoices",
      reason: "Reason for the correction",
      reasonHint: "Printed on the rectifying invoice. For example: wrong price, service cancelled.",
      rectifyDateHint: "In 2026 or 2027, and not before the invoice you correct.",
      rectifyLinesHint: "The lines are the differences. They start as the original invoice reversed, which cancels it in full. To correct only a part, change the amounts or remove lines. A negative price lowers the invoice, a positive one raises it.",
      issueRectifying: "Issue the rectifying invoice",
      rectifyTitle: (label) => `Rectify invoice ${label}`,
      rectifyIntro: "A rectifying invoice corrects an invoice already issued, without deleting it. It takes its own number in the R series and cannot be edited.",
      errors: {
        "no-lines": "Add at least one line.",
        "too-many-lines": "An invoice has at most 50 lines.",
        description: "write a description of 2 to 200 characters.",
        quantity: "write a quantity above zero, with at most two decimals.",
        price: "write a unit price other than zero, such as 1234,56.",
        vat: "choose the VAT.",
        withholding: "Choose the withholding.",
        date: "Choose an issue date in 2026 or 2027.",
        amount: "The invoice amount is zero or too large.",
        client: "Choose one of your clients.",
        issuer: "Save your details first.",
        note: "A line has no VAT: write the legal mention that explains why.",
        order: "The date is before your last invoice of the series, or before the invoice you correct. Invoices must follow in date order.",
        reason: "Write the reason for the correction, at least 5 characters.",
        original: "The invoice to correct was not found, or it is itself a rectifying invoice.",
        save: "The invoice could not be issued. Try again.",
      },
      lineError: (line, message) => `Line ${line}: ${message}`,
    },
    doc: {
      invoice: "Invoice",
      rectifying: "Rectifying invoice",
      rectifies: (label, date) => `Rectifies invoice ${label} of ${date}`,
      reason: "Reason",
      rectify: "Rectify this invoice",
      rectifiedBy: "Rectified by",
      number: "Number",
      date: "Date",
      issuer: "Issued by",
      client: "Client",
      taxId: "NIF",
      euVatNumber: "EU VAT number",
      description: "Description",
      quantity: "Quantity",
      unitPrice: "Unit price",
      amount: "Amount",
      base: "Taxable base",
      vatColumn: "VAT",
      vatOn: (percent, base) => `VAT ${percent} % on ${base}`,
      noVatOn: (base) => `No VAT on ${base}`,
      withholding: (percent) => `IRPF withholding ${percent} %`,
      total: "Invoice total",
      payable: "To receive",
      print: "Print or save as PDF",
      back: "Back to invoices",
      notFound: "That invoice was not found.",
      deleteTitle: "Delete this invoice",
      deleteNote: "Only the last invoice of its series can be deleted, and only if no rectifying invoice points at it, so the numbering keeps no gap. Do not delete an invoice you already sent: rectify it.",
      deleteConfirm: "Delete the invoice",
      deleteErrors: { "not-last": "Only the last invoice of its series can be deleted, and not one that was rectified.", save: "The invoice could not be deleted. Try again." },
    },
  },
  es: {
    eyebrow: "Facturación",
    title: "Facturas",
    intro: "Crea las facturas que envías a tus clientes. NEVIO las numera en orden, calcula el IVA y la retención con reglas fijas y te da una página para imprimir o guardar en PDF.",
    notVerifactu: "NEVIO encadena cada factura con la anterior mediante su huella, como pide la ley antifraude. Todavía no envía los registros a la AEAT ni imprime el código QR: esa parte llega antes del 6 de octubre de 2028. Consulta con tu asesor que esto se ajusta a tus obligaciones.",
    devengo: {
      title: "Una factura cuenta en el IVA el día que la emites",
      body:
        "No el día que te pagan. Una factura emitida el 21 de noviembre entra en el cuarto trimestre aunque siga sin cobrar en enero, y NEVIO la coloca ahí en tu Modelo 303. Contar las facturas cuando llega el dinero es el error que más caro sale a los autónomos: un trimestre puede cerrarse debiendo IVA de dinero que aún no has cobrado.",
    },
    loadFailed: "No se han podido leer tus facturas. Recarga la página.",
    issuerTitle: "Tus datos",
    issuerIntro: "Se imprimen en cada factura nueva. Una factura ya emitida conserva los datos con los que se emitió.",
    clientsTitle: "Clientes",
    clientsEmpty: "Aún no hay clientes.",
    addClient: "Añadir el cliente",
    fields: { legalName: "Nombre o razón social", taxId: "NIF", address: "Dirección", postalCode: "Código postal", city: "Localidad", country: "País", paymentNote: "Datos de pago" },
    hints: {
      taxIdIssuer: "Tu DNI o NIE, por ejemplo 12345678Z.",
      taxIdClient: "NIF, CIF o número de IVA extranjero, sin espacios.",
      country: "Dos letras, por ejemplo ES.",
      paymentNote: "Opcional. Por ejemplo tu IBAN y el plazo de pago. Se imprime al pie de la factura.",
    },
    save: "Guardar",
    saving: "Guardando…",
    saved: "Guardado.",
    vies: {
      valid: "NIF-IVA comprobado en VIES: válido. Las facturas sin IVA a este cliente llevarán la mención de inversión del sujeto pasivo y los dos NIF-IVA.",
      invalid: "VIES no reconoce este NIF-IVA. Compruébalo con tu cliente antes de facturar sin IVA.",
      unavailable: "VIES no ha respondido y no se ha podido comprobar el NIF-IVA. Vuelve a intentarlo más tarde en la web de VIES.",
    },
    delete: "Eliminar",
    partyErrors: {
      legalName: "Escribe el nombre, de 2 a 120 caracteres.",
      taxId: "Ese número fiscal no es válido. Revisa los dígitos y la letra.",
      address: "Escribe la dirección.",
      postalCode: "Escribe el código postal.",
      city: "Escribe la localidad.",
      country: "Escribe el país con dos letras, por ejemplo ES.",
      paymentNote: "Los datos de pago son demasiado largos.",
      duplicate: "Ya tienes un cliente con ese número fiscal.",
      save: "No se ha podido guardar. Inténtalo de nuevo.",
    },
    totals: {
      title: (year) => `Tus facturas en ${year}`,
      invoiced: "Facturado",
      collected: "Cobrado",
      pending: "Pendiente de cobro",
      note: "Importes a cobrar: con el IVA y menos la retención. Es un recuento, no una cifra fiscal.",
      pendingNote: (count, since) =>
        count === 1 ? `Queda 1 factura sin cobrar, la más antigua emitida el ${since}.` : `Quedan ${count} facturas sin cobrar, la más antigua emitida el ${since}.`,
      allPaid: "Todas las facturas del año están cobradas.",
    },
    listTitle: "Facturas emitidas",
    listEmpty: "Aún no hay facturas.",
    newInvoice: "Nueva factura",
    needSetup: "Guarda primero tus datos y añade un cliente.",
    thNumber: "Número",
    thDate: "Fecha",
    thClient: "Cliente",
    thTotal: "Total",
    thPayable: "A cobrar",
    rectifyingTag: "Rectificativa",
    email: {
      title: "Enviar por email",
      intro: "NEVIO envía la factura en PDF a la dirección que escribas. El mensaje sale desde NEVIO en tu nombre, y la respuesta de tu cliente llega a tu propia dirección.",
      recipient: "Email de tu cliente",
      message: "Mensaje",
      messageHint: "Opcional. Se añade al correo, encima de tu nombre.",
      send: "Enviar la factura",
      sending: "Enviando…",
      done: "Enviada.",
      sentTo: (recipient, date) => `Enviada a ${recipient} el ${date}`,
      downloadPdf: "Descargar el PDF",
      subject: (kind, label, issuer) => `${kind} ${label} de ${issuer}`,
      body: ({ kind, label, issuer, payable, message }) =>
        [`Hola:`, `Adjunto la ${kind.toLowerCase()} ${label} de ${issuer}, por un importe de ${payable}.`, ...(message ? [message] : []), `Un saludo,\n${issuer}`, `Enviado con NEVIO en nombre de ${issuer}. Responde a este correo para escribirle directamente.`].join("\n\n"),
      errors: {
        recipient: "Esa dirección de email no es válida.",
        unavailable: "El envío por email aún no está disponible. Descarga el PDF y envíalo tú.",
        limit: "Has alcanzado el límite de envíos de hoy. Inténtalo mañana, o descarga el PDF.",
        send: "No se ha podido enviar el correo. Revisa la dirección e inténtalo de nuevo.",
        save: "No se ha podido enviar el correo. Inténtalo de nuevo.",
        plan: "El envío por email forma parte del plan NEVIO. Suscríbete en Ajustes, o descarga el PDF y envíalo tú.",
      },
    },
    payments: {
      thStatus: "Cobro",
      paid: (date) => `Cobrada el ${date}`,
      pending: "Pendiente",
      title: "Cobros encontrados en tus movimientos",
      intro: "NEVIO compara cada factura pendiente con el dinero recibido en tus movimientos importados: mismo importe al céntimo, con fecha igual o posterior a la factura. No se vincula nada hasta que lo confirmas.",
      sure: "Encaja un solo movimiento, y no encaja con ninguna otra factura.",
      choose: "Encajan varios movimientos, o el movimiento encaja con varias facturas. Elige.",
      movement: (date, description) => `${date} · ${description}`,
      confirm: "Confirmar el cobro",
      confirmAll: (count) => `Confirmar los ${count} cobros seguros`,
      working: "Guardando…",
      paidBy: (date, description) => `Cobrada con el movimiento del ${date}: ${description}`,
      unlink: "Quitar el vínculo",
      errors: {
        mismatch: "Un movimiento ya no encaja con su factura (importe o fecha). No se ha vinculado.",
        taken: "Ese movimiento ya cobra otra factura.",
        save: "No se ha podido guardar el cobro. Inténtalo de nuevo.",
      },
    },
    open: "Abrir",
    duplicate: "Nueva igual que esta",
    duplicateHint: "Empieza una factura nueva con el mismo cliente, las mismas líneas y la misma nota. Con la fecha de hoy y su propio número.",
    form: {
      title: "Nueva factura",
      intro: "El número se asigna al emitirla. Una factura emitida no se puede modificar.",
      client: "Cliente",
      chooseClient: "Elige un cliente",
      issueDate: "Fecha de expedición",
      dateHint: "En 2026 o 2027, y no anterior a tu última factura.",
      linesTitle: "Líneas",
      description: "Descripción",
      quantity: "Cantidad",
      unitPrice: "Precio unitario sin IVA",
      addLine: "Añadir una línea",
      removeLine: "Quitar",
      vat: "IVA",
      withholding: "Retención de IRPF",
      legalNote: "Mención legal",
      legalNoteHint: "Obligatoria si una línea va sin IVA: indica el motivo, por ejemplo el artículo de la exención. Para un cliente empresa de otro país de la UE, NEVIO añade la mención de inversión del sujeto pasivo. Opcional en los demás casos.",
      preview: "Totales",
      previewPending: "Rellena una línea para ver los totales.",
      issue: "Emitir la factura",
      issuing: "Emitiendo…",
      warning: "Revísalo todo antes de emitir: la factura toma el número siguiente y no se puede cambiar.",
      back: "Volver a las facturas",
      reason: "Motivo de la rectificación",
      reasonHint: "Se imprime en la factura rectificativa. Por ejemplo: precio erróneo, servicio anulado.",
      rectifyDateHint: "En 2026 o 2027, y no anterior a la factura que rectificas.",
      rectifyLinesHint: "Las líneas son las diferencias. Empiezan como la factura original en negativo, lo que la anula por completo. Para corregir solo una parte, cambia los importes o quita líneas. Un precio negativo reduce la factura, uno positivo la aumenta.",
      issueRectifying: "Emitir la factura rectificativa",
      rectifyTitle: (label) => `Rectificar la factura ${label}`,
      rectifyIntro: "Una factura rectificativa corrige una factura ya emitida, sin eliminarla. Toma su propio número en la serie R y no se puede modificar.",
      errors: {
        "no-lines": "Añade al menos una línea.",
        "too-many-lines": "Una factura tiene como máximo 50 líneas.",
        description: "escribe una descripción de 2 a 200 caracteres.",
        quantity: "escribe una cantidad mayor que cero, con dos decimales como máximo.",
        price: "escribe un precio unitario distinto de cero, como 1234,56.",
        vat: "elige el IVA.",
        withholding: "Elige la retención.",
        date: "Elige una fecha de expedición de 2026 o 2027.",
        amount: "El importe de la factura es cero o demasiado alto.",
        client: "Elige uno de tus clientes.",
        issuer: "Guarda primero tus datos.",
        note: "Hay una línea sin IVA: escribe la mención legal que explica el motivo.",
        order: "La fecha es anterior a tu última factura de la serie, o a la factura que rectificas. Las facturas deben seguir el orden de fechas.",
        reason: "Escribe el motivo de la rectificación, 5 caracteres como mínimo.",
        original: "No se ha encontrado la factura que quieres rectificar, o es ella misma una rectificativa.",
        save: "No se ha podido emitir la factura. Inténtalo de nuevo.",
      },
      lineError: (line, message) => `Línea ${line}: ${message}`,
    },
    doc: {
      invoice: "Factura",
      rectifying: "Factura rectificativa",
      rectifies: (label, date) => `Rectifica la factura ${label} de fecha ${date}`,
      reason: "Motivo",
      rectify: "Rectificar esta factura",
      rectifiedBy: "Rectificada por",
      number: "Número",
      date: "Fecha",
      issuer: "Emisor",
      client: "Cliente",
      taxId: "NIF",
      euVatNumber: "NIF-IVA",
      description: "Descripción",
      quantity: "Cantidad",
      unitPrice: "Precio unitario",
      amount: "Importe",
      base: "Base imponible",
      vatColumn: "IVA",
      vatOn: (percent, base) => `IVA ${percent} % sobre ${base}`,
      noVatOn: (base) => `Sin IVA sobre ${base}`,
      withholding: (percent) => `Retención IRPF ${percent} %`,
      total: "Total factura",
      payable: "A cobrar",
      print: "Imprimir o guardar en PDF",
      back: "Volver a las facturas",
      notFound: "No se ha encontrado esa factura.",
      deleteTitle: "Eliminar esta factura",
      deleteNote: "Solo se puede eliminar la última factura de su serie, y solo si ninguna rectificativa la corrige, para que la numeración no tenga huecos. No elimines una factura que ya has enviado: rectifícala.",
      deleteConfirm: "Eliminar la factura",
      deleteErrors: { "not-last": "Solo se puede eliminar la última factura de su serie, y no una que ha sido rectificada.", save: "No se ha podido eliminar la factura. Inténtalo de nuevo." },
    },
  },
};
