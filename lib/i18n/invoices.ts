import type { UiLocale } from "@/lib/i18n/locale";

type Field = "legalName" | "taxId" | "address" | "postalCode" | "city" | "country" | "paymentNote";

export type InvoicesText = {
  eyebrow: string;
  title: string;
  intro: string;
  notVerifactu: string;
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
  delete: string;
  partyErrors: Record<Field | "duplicate" | "save", string>;
  listTitle: string;
  listEmpty: string;
  newInvoice: string;
  needSetup: string;
  thNumber: string;
  thDate: string;
  thClient: string;
  thTotal: string;
  thPayable: string;
  open: string;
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
    errors: Record<"no-lines" | "too-many-lines" | "description" | "quantity" | "price" | "vat" | "withholding" | "date" | "amount" | "client" | "issuer" | "note" | "order" | "save", string>;
    lineError: (line: number, message: string) => string;
  };
  doc: {
    invoice: string;
    number: string;
    date: string;
    issuer: string;
    client: string;
    taxId: string;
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
    notVerifactu: "NEVIO is not a Veri*Factu system: it creates no chained record and no QR code, and sends nothing to the AEAT. Check with your asesor that this fits your obligations.",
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
    listTitle: "Issued invoices",
    listEmpty: "No invoice yet.",
    newInvoice: "New invoice",
    needSetup: "Save your details and add a client first.",
    thNumber: "Number",
    thDate: "Date",
    thClient: "Client",
    thTotal: "Total",
    thPayable: "To receive",
    open: "Open",
    form: {
      title: "New invoice",
      intro: "The number is assigned when you issue it. An issued invoice cannot be edited.",
      client: "Client",
      chooseClient: "Choose a client",
      issueDate: "Issue date",
      dateHint: "In 2026, and not before your last invoice.",
      linesTitle: "Lines",
      description: "Description",
      quantity: "Quantity",
      unitPrice: "Unit price without VAT",
      addLine: "Add a line",
      removeLine: "Remove",
      vat: "VAT",
      withholding: "Income tax withholding (IRPF)",
      legalNote: "Legal mention",
      legalNoteHint: "Required when a line has no VAT: write why, for example the article of the exemption. Optional otherwise.",
      preview: "Totals",
      previewPending: "Fill in a line to see the totals.",
      issue: "Issue the invoice",
      issuing: "Issuing…",
      warning: "Check everything before you issue: the invoice takes the next number and cannot be changed.",
      back: "Back to invoices",
      errors: {
        "no-lines": "Add at least one line.",
        "too-many-lines": "An invoice has at most 50 lines.",
        description: "write a description of 2 to 200 characters.",
        quantity: "write a quantity above zero, with at most two decimals.",
        price: "write a unit price above zero, such as 1234,56.",
        vat: "choose the VAT.",
        withholding: "Choose the withholding.",
        date: "Choose an issue date in 2026.",
        amount: "The invoice amount is too large.",
        client: "Choose one of your clients.",
        issuer: "Save your details first.",
        note: "A line has no VAT: write the legal mention that explains why.",
        order: "The date is before your last invoice of the year. Invoices must follow in date order.",
        save: "The invoice could not be issued. Try again.",
      },
      lineError: (line, message) => `Line ${line}: ${message}`,
    },
    doc: {
      invoice: "Invoice",
      number: "Number",
      date: "Date",
      issuer: "Issued by",
      client: "Client",
      taxId: "NIF",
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
      deleteNote: "Only the last invoice of the year can be deleted, so the numbering keeps no gap. Do not delete an invoice you already sent.",
      deleteConfirm: "Delete the invoice",
      deleteErrors: { "not-last": "Only the last invoice of the year can be deleted.", save: "The invoice could not be deleted. Try again." },
    },
  },
  es: {
    eyebrow: "Facturación",
    title: "Facturas",
    intro: "Crea las facturas que envías a tus clientes. NEVIO las numera en orden, calcula el IVA y la retención con reglas fijas y te da una página para imprimir o guardar en PDF.",
    notVerifactu: "NEVIO no es un sistema Veri*Factu: no genera registros encadenados ni código QR y no envía nada a la AEAT. Consulta con tu asesor que esto se ajusta a tus obligaciones.",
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
    listTitle: "Facturas emitidas",
    listEmpty: "Aún no hay facturas.",
    newInvoice: "Nueva factura",
    needSetup: "Guarda primero tus datos y añade un cliente.",
    thNumber: "Número",
    thDate: "Fecha",
    thClient: "Cliente",
    thTotal: "Total",
    thPayable: "A cobrar",
    open: "Abrir",
    form: {
      title: "Nueva factura",
      intro: "El número se asigna al emitirla. Una factura emitida no se puede modificar.",
      client: "Cliente",
      chooseClient: "Elige un cliente",
      issueDate: "Fecha de expedición",
      dateHint: "En 2026, y no anterior a tu última factura.",
      linesTitle: "Líneas",
      description: "Descripción",
      quantity: "Cantidad",
      unitPrice: "Precio unitario sin IVA",
      addLine: "Añadir una línea",
      removeLine: "Quitar",
      vat: "IVA",
      withholding: "Retención de IRPF",
      legalNote: "Mención legal",
      legalNoteHint: "Obligatoria si una línea va sin IVA: indica el motivo, por ejemplo el artículo de la exención. Opcional en los demás casos.",
      preview: "Totales",
      previewPending: "Rellena una línea para ver los totales.",
      issue: "Emitir la factura",
      issuing: "Emitiendo…",
      warning: "Revísalo todo antes de emitir: la factura toma el número siguiente y no se puede cambiar.",
      back: "Volver a las facturas",
      errors: {
        "no-lines": "Añade al menos una línea.",
        "too-many-lines": "Una factura tiene como máximo 50 líneas.",
        description: "escribe una descripción de 2 a 200 caracteres.",
        quantity: "escribe una cantidad mayor que cero, con dos decimales como máximo.",
        price: "escribe un precio unitario mayor que cero, como 1234,56.",
        vat: "elige el IVA.",
        withholding: "Elige la retención.",
        date: "Elige una fecha de expedición de 2026.",
        amount: "El importe de la factura es demasiado alto.",
        client: "Elige uno de tus clientes.",
        issuer: "Guarda primero tus datos.",
        note: "Hay una línea sin IVA: escribe la mención legal que explica el motivo.",
        order: "La fecha es anterior a tu última factura del año. Las facturas deben seguir el orden de fechas.",
        save: "No se ha podido emitir la factura. Inténtalo de nuevo.",
      },
      lineError: (line, message) => `Línea ${line}: ${message}`,
    },
    doc: {
      invoice: "Factura",
      number: "Número",
      date: "Fecha",
      issuer: "Emisor",
      client: "Cliente",
      taxId: "NIF",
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
      deleteNote: "Solo se puede eliminar la última factura del año, para que la numeración no tenga huecos. No elimines una factura que ya has enviado.",
      deleteConfirm: "Eliminar la factura",
      deleteErrors: { "not-last": "Solo se puede eliminar la última factura del año.", save: "No se ha podido eliminar la factura. Inténtalo de nuevo." },
    },
  },
};
