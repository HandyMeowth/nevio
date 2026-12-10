import type { Article } from "@/features/guides/articles/types";

export const roiRegistrationAndViesCheckSpain: Article = {
  slug: "roi-registration-and-vies-check-spain",
  category: "start",
  language: "en",
  checkedOn: "2026-12-10",
  title: "Getting your EU VAT number: ROI registration and the VIES check, step by step",
  description:
    "How an autónomo joins the register of intra-community operators (ROI) with Modelo 036, checks the number in VIES, and invoices an EU business client without Spanish VAT.",
  intro:
    "To invoice a business in another EU country without Spanish VAT, you need an EU VAT number, and your client needs one too. In Spain you get yours by joining the register of intra-community operators (ROI). It is free and you can do it yourself online, with the same census form you used to register as autónomo.",
  sections: [
    {
      heading: "Step 1: ask for it on Modelo 036",
      paragraphs: [
        "If you are already registered, file a change declaration (modificación) of Modelo 036 on the tax agency's website. If you are registering now, you can ask for it in the same declaration.",
        "Tick box 582, the request to join the ROI, and write in box 584 the date you expect your first EU operation.",
        "File it before that first operation: the request has to come before the circumstances that require it.",
      ],
    },
    {
      heading: "Step 2: wait for the answer, and do not invoice before",
      paragraphs: [
        "Joining the ROI is not automatic: the tax agency reviews the request. If it has not answered within three months, you can treat the request as refused.",
        "Your EU VAT number is your Spanish tax number (NIF) with ES in front. Until it is active, do not issue invoices without VAT to EU businesses on the strength of it.",
      ],
    },
    {
      heading: "Step 3: check both numbers in VIES",
      paragraphs: [
        "VIES is the European Commission's public search that says whether an EU VAT number is valid for intra-community operations. Enter the country and the number.",
        "Check your own number first. If you do not appear, the request was not correctly filed: you will not show in VIES unless box 582 was ticked on your Modelo 036.",
        "Then check your client's number before the first invoice, and keep a copy of the result with the invoice. If it is not valid in VIES, do not invoice without VAT until the client sorts it out.",
      ],
    },
    {
      heading: "Step 4: the invoice",
      paragraphs: [
        "For most services to a business established in another EU country, the client declares the VAT in its own country, so your invoice carries no Spanish VAT.",
        "When the client is the one who declares the VAT, the invoice must say so with the words «inversión del sujeto pasivo» (reverse charge). Put both EU VAT numbers on it, yours and your client's.",
        "Some services follow other rules, for example those linked to a property or an event: the tax agency's service locator (Localizador de prestación de servicios) tells you where each service is taxed.",
      ],
    },
    {
      heading: "Step 5: the returns",
      paragraphs: [
        "Each quarter, the invoices go into Modelo 349, the summary of EU operations, with the client's EU VAT number and key S, and into the box for EU services of your Modelo 303. The invoicing guide for EU clients covers both returns and their deadlines.",
        "The ROI works both ways: when you buy a service from a business in another EU country (software, advertising, hosting), you give your EU VAT number, the supplier invoices without VAT, and you declare that VAT yourself in Modelo 303. It is charged and deducted in the same return, so it costs you nothing, but it has to appear.",
      ],
    },
    {
      heading: "How NEVIO helps",
      paragraphs: [
        "NEVIO sums your invoices to EU business clients per client, with the EU VAT number and key S, for Modelo 349, and puts the same total in your Modelo 303 estimate.",
        "When you mark a business payment as reverse charge from an EU supplier, NEVIO self-assesses the VAT and deducts it in the same estimate, lists the supplier under key I for Modelo 349, and shows it on your annual Modelo 390 card.",
      ],
    },
  ],
  limits: [
    "Sales of goods, distance sales to consumers and the EU one-stop shop (OSS) are not covered.",
    "The exact VAT treatment depends on the service and the client: check the tax agency's service locator for your case.",
    "If the tax agency asks for more information about your request, answer it within its deadline: this guide does not cover that procedure.",
  ],
  sources: [
    {
      title: "Identificación para realizar operaciones con otros empresarios dentro de la UE: ROI, VIES, NIF-IVA y NVAT",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/iva/iva-operaciones-comercio-exterior/identificacion-realizar-operaciones-otros-empresarios-ue.html",
      consultedOn: "2026-12-10",
    },
    {
      title: "Guía práctica del modelo 036: declaración de modificación (casillas 582 y 583)",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/guia-practica-cumplimentacion-modelo-censal-036/capitulo-01-cuestiones-generales/plazos-presentacion/declaracion-modificacion-modelo-036.html",
      consultedOn: "2026-12-10",
    },
    {
      title: "IVA: registro y pago en la UE (alta en el ROI y VIES)",
      publisher: "Punto de Acceso General, administracion.gob.es",
      url: "https://administracion.gob.es/pag_Home/es/Tu-espacio-europeo/derechos-obligaciones/empresas/impuestos/IVA/registro-pago",
      consultedOn: "2026-12-10",
    },
    {
      title: "Manual de IVA 2026: contenido general de las facturas ordinarias (mención «inversión del sujeto pasivo»)",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-iva-2026/capitulo-10-obligac-formales-suj-registro/obligaciones-materia-facturacion/contenido-general-facturas-ordinarias.html",
      consultedOn: "2026-12-10",
    },
    {
      title: "VIES: VAT number validation",
      publisher: "European Commission",
      url: "https://ec.europa.eu/taxation_customs/vies/",
      consultedOn: "2026-12-10",
    },
  ],
  tool: { href: "/calculadoras/modelo-303", label: "Estimate my Modelo 303" },
};
