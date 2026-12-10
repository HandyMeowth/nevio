import { countryName, registrationLabel } from "@/features/profile/options";
import type { UiLocale } from "@/lib/i18n/locale";

/** Text of the welcome wizard. Plain data and small functions, so the client component can import it. */
export type OnboardingText = {
  step: (current: number, total: number) => string;
  country: (code: string) => string;
  registration: (status: string) => string;
  yes: string;
  no: string;
  notSure: string;
  notSet: string;
  notProvided: string;
  optional: string;
  optionalDate: string;
  later: string;
  welcome: {
    title: string;
    lede: string;
    name: string;
    language: string;
    languageHint: string;
    selectLanguage: string;
    acknowledge: string;
  };
  place: {
    title: string;
    lede: string;
    country: string;
    selectCountry: string;
    jurisdiction: string;
    jurisdictionHint: string;
    selectJurisdiction: string;
    currency: string;
    selectCurrency: string;
    timezone: string;
    selectTimezone: string;
  };
  situation: {
    title: string;
    lede: string;
    salaried: string;
    salariedDetail: string;
    selfEmployed: string;
    selfEmployedDetail: string;
    owner: string;
    ownerDetail: string;
    configureLater: string;
    configureLaterDetail: string;
  };
  employment: {
    title: string;
    lede: string;
    employer: string;
    startDate: string;
    income: string;
    incomeHint: string;
    incomeCurrency: string;
  };
  business: {
    title: string;
    lede: string;
    activity: string;
    name: string;
    status: string;
    statusHint: string;
    selectStatus: string;
    startDate: string;
    startDateHint: string;
    vat: string;
    vatHint: string;
    taxRegime: string;
    taxRegimeHint: string;
    taxRegimeDirect: string;
    taxRegimeModules: string;
    taxRegimeModulesNote: string;
    taxRegimeUnknownNote: string;
    vatRegime: string;
    vatRegimeHint: string;
    vatRegimeGeneral: string;
    vatRegimeRecargo: string;
    vatRegimeSimplificado: string;
    vatRegimeAgricultura: string;
    vatRegimeOther: string;
    vatRegimeUnknown: string;
    vatRegimeRecargoNote: string;
    vatRegimeSimplificadoNote: string;
    vatRegimeAgriculturaNote: string;
    vatRegimeOtherNote: string;
    vatRegimeCaution: string;
    selectAnswer: string;
    currency: string;
  };
  review: {
    title: string;
    lede: string;
    name: string;
    language: string;
    country: string;
    jurisdiction: string;
    currency: string;
    timezone: string;
    salaried: string;
    selfEmployed: string;
    income: string;
    activity: string;
    registration: string;
    confirm: string;
    edit: string;
  };
  back: string;
  cancel: string;
  saving: string;
  save: string;
  continue: string;
};

const spanishCountries: Record<string, string> = {
  ES: "España",
  FR: "Francia",
  DE: "Alemania",
  IT: "Italia",
  PT: "Portugal",
  NL: "Países Bajos",
  BE: "Bélgica",
  IE: "Irlanda",
  AT: "Austria",
  LU: "Luxemburgo",
};

const spanishRegistration: Record<string, string> = {
  not_registered: "Sin alta",
  registered: "De alta",
  ended: "Baja tramitada",
  unknown: "No lo sé",
};

export const onboardingText: Record<UiLocale, OnboardingText> = {
  en: {
    step: (current, total) => `Step ${current} of ${total}`,
    country: countryName,
    registration: registrationLabel,
    yes: "Yes",
    no: "No",
    notSure: "Not sure",
    notSet: "Not set",
    notProvided: "Not provided",
    optional: "Optional",
    optionalDate: "Optional. Use YYYY-MM-DD.",
    later: "Later",
    welcome: {
      title: "Welcome to NEVIO",
      lede: "NEVIO keeps your work situation, income context, and your records in one place. Tax and social-security figures are estimates. Nothing here is an official filing or professional advice.",
      name: "What should NEVIO call you?",
      language: "Language",
      languageHint: "The public introduction stays in English.",
      selectLanguage: "Select a language",
      acknowledge: "I understand that NEVIO does not file returns, pay authorities, or give professional advice.",
    },
    place: {
      title: "Country and jurisdiction",
      lede: "Choose these yourself. NEVIO does not infer tax residence from your IP address or browser language. Saving a country does not turn tax rules on.",
      country: "Country of residence",
      selectCountry: "Select a country",
      jurisdiction: "Tax jurisdiction",
      jurisdictionHint: "Spain is the first jurisdiction covered. Its figures are estimates.",
      selectJurisdiction: "Select a tax jurisdiction",
      currency: "Currency",
      selectCurrency: "Select a currency",
      timezone: "Time zone",
      selectTimezone: "Select a time zone",
    },
    situation: {
      title: "Professional situation",
      lede: "You can be salaried, self-employed, or both. The first supported profile is a person in Spain who may have either or both. Other situations stay marked for later.",
      salaried: "Salaried employee",
      salariedDetail: "You have an employer and a salary. Employer name and income stay optional.",
      selfEmployed: "Self-employed or freelancer",
      selfEmployedDetail: "You have an activity of your own. VAT and registration are asked separately, without assuming they match every autónomo.",
      owner: "Business owner",
      ownerDetail: "A distinct company profile is not available in this version.",
      configureLater: "Configure the rest later",
      configureLaterDetail: "Save the country and jurisdiction now, and leave employment or self-employment empty.",
    },
    employment: {
      title: "Employment",
      lede: "Employer and gross annual income are optional. This figure is what you enter. It is not a calculated income total.",
      employer: "Employer",
      startDate: "Start date",
      income: "Gross annual income",
      incomeHint: "Optional. Digits with up to 2 decimal places.",
      incomeCurrency: "Income currency",
    },
    business: {
      title: "Self-employment",
      lede: "Registration and VAT are separate facts. Not sure is a valid answer. NEVIO does not assume an obligation from either one.",
      activity: "Activity",
      name: "Business name",
      status: "Registration status",
      statusHint: "Whether you are registered as self-employed with the tax office and the Social Security, not whether you have clients.",
      selectStatus: "Select a status",
      startDate: "Registration start date",
      startDateHint: "The day you registered as self-employed (forms 036 or 037 and the RETA), not the day you started with a client.",
      vat: "VAT registered",
      vatHint: "Whether your activity charges VAT on its invoices. Some activities, such as healthcare, are exempt.",
      taxRegime: "How is the income tax on your activity worked out?",
      taxRegimeHint: "If you file Modelo 130 every quarter, it is direct estimation. If you file Modelo 131, it is módulos.",
      taxRegimeDirect: "Direct estimation (the usual one)",
      taxRegimeModules: "Módulos (objective estimation)",
      taxRegimeModulesNote:
        "NEVIO works out the Modelo 130 and the Modelo 303 under direct estimation and the general VAT regime. Under módulos your instalment form is the Modelo 131, which NEVIO does not prepare. You can keep using NEVIO for your invoices, your movements and your receipts, and leave the filings to our gestor. The VAT below is only right if you are in the general VAT regime.",
      taxRegimeUnknownNote:
        "Check which form you filed last quarter: the 130 is direct estimation, the 131 is módulos. You can change this later in Settings.",
      vatRegime: "Which VAT regime are you in?",
      vatRegimeHint: "If you charge VAT on your invoices and file Modelo 303 every quarter, it is the general regime.",
      vatRegimeGeneral: "General regime (the usual one)",
      vatRegimeRecargo: "Equivalence surcharge",
      vatRegimeSimplificado: "Simplified regime",
      vatRegimeAgricultura: "Farming, livestock and fishing (REAGP)",
      vatRegimeOther: "Another special regime",
      vatRegimeUnknown: "I don't know",
      vatRegimeRecargoNote:
        "NEVIO does not prepare the Modelo 303 under the equivalence surcharge. You can keep using NEVIO for your invoices, your movements and your receipts.",
      vatRegimeSimplificadoNote:
        "NEVIO does not prepare the Modelo 303 under the simplified regime. You can keep using NEVIO for your invoices, your movements and your receipts.",
      vatRegimeAgriculturaNote:
        "NEVIO does not prepare the Modelo 303 for farming, livestock and fishing. You can keep using NEVIO for your invoices, your movements and your receipts.",
      vatRegimeOtherNote:
        "NEVIO does not prepare the Modelo 303 under this special regime. You can keep using NEVIO for your invoices, your movements and your receipts.",
      vatRegimeCaution: "The Modelo 303 is only right in the general VAT regime.",
      selectAnswer: "Select an answer",
      currency: "Activity currency",
    },
    review: {
      title: "Review",
      lede: "NEVIO stores this profile in your account so the dashboard and settings can show it. It is not sent to a tax authority. NEVIO does not file a return or pay anyone for you.",
      name: "Name",
      language: "Language",
      country: "Country",
      jurisdiction: "Tax jurisdiction",
      currency: "Currency",
      timezone: "Time zone",
      salaried: "Salaried",
      selfEmployed: "Self-employed",
      income: "Gross annual income",
      activity: "Activity",
      registration: "Registration",
      confirm: "Save this profile. I can change it later in settings.",
      edit: "Edit",
    },
    back: "Back",
    cancel: "Cancel",
    saving: "Saving profile…",
    save: "Save and open overview",
    continue: "Continue",
  },
  es: {
    step: (current, total) => `Paso ${current} de ${total}`,
    country: (code) => spanishCountries[code] ?? countryName(code),
    registration: (status) => spanishRegistration[status] ?? registrationLabel(status),
    yes: "Sí",
    no: "No",
    notSure: "No lo sé",
    notSet: "Sin indicar",
    notProvided: "No indicado",
    optional: "Opcional",
    optionalDate: "Opcional. Formato AAAA-MM-DD.",
    later: "Más adelante",
    welcome: {
      title: "Te damos la bienvenida a NEVIO",
      lede: "NEVIO reúne en un solo lugar tu situación laboral, tus ingresos y tus movimientos. Las cifras de impuestos y de Seguridad Social son estimaciones. Nada de esto es una presentación oficial ni asesoramiento profesional.",
      name: "¿Cómo quieres que te llame NEVIO?",
      language: "Idioma",
      languageHint: "La página pública de presentación sigue en inglés.",
      selectLanguage: "Elige un idioma",
      acknowledge: "Entiendo que NEVIO no presenta declaraciones, no paga a las administraciones y no da asesoramiento profesional.",
    },
    place: {
      title: "País y jurisdicción",
      lede: "Elígelos tú. NEVIO no deduce tu residencia fiscal de tu dirección IP ni del idioma del navegador. Guardar un país no activa ninguna regla fiscal.",
      country: "País de residencia",
      selectCountry: "Elige un país",
      jurisdiction: "Jurisdicción fiscal",
      jurisdictionHint: "España es la primera jurisdicción cubierta. Sus cifras son estimaciones.",
      selectJurisdiction: "Elige una jurisdicción fiscal",
      currency: "Moneda",
      selectCurrency: "Elige una moneda",
      timezone: "Zona horaria",
      selectTimezone: "Elige una zona horaria",
    },
    situation: {
      title: "Situación profesional",
      lede: "Puedes trabajar por cuenta ajena, por cuenta propia o ambas. El primer perfil cubierto es una persona en España con una de las dos o las dos. El resto de situaciones quedan para más adelante.",
      salaried: "Por cuenta ajena",
      salariedDetail: "Tienes un empleador y una nómina. El nombre del empleador y los ingresos son opcionales.",
      selfEmployed: "Autónomo o freelance",
      selfEmployedDetail: "Tienes una actividad propia. El IVA y el alta se preguntan por separado, sin dar por hecho que son iguales para todos los autónomos.",
      owner: "Propietario de una empresa",
      ownerDetail: "En esta versión no hay un perfil específico de sociedad.",
      configureLater: "Configurar el resto más adelante",
      configureLaterDetail: "Guarda ahora el país y la jurisdicción, y deja vacíos el empleo y la actividad por cuenta propia.",
    },
    employment: {
      title: "Empleo",
      lede: "El empleador y el ingreso bruto anual son opcionales. La cifra es la que tú indicas. No es un total de ingresos calculado.",
      employer: "Empleador",
      startDate: "Fecha de inicio",
      income: "Ingreso bruto anual",
      incomeHint: "Opcional. Cifras con 2 decimales como máximo.",
      incomeCurrency: "Moneda de los ingresos",
    },
    business: {
      title: "Actividad por cuenta propia",
      lede: "El alta y el IVA son dos datos distintos. «No lo sé» es una respuesta válida. NEVIO no deduce ninguna obligación de ninguno de los dos.",
      activity: "Actividad",
      name: "Nombre comercial",
      status: "Situación de alta",
      statusHint: "Si estás dada de alta como autónoma en Hacienda y en la Seguridad Social, no si tienes clientes.",
      selectStatus: "Elige una situación",
      startDate: "Fecha de alta",
      startDateHint: "El día en que te diste de alta como autónoma (modelo 036 o 037 y el RETA), no el día en que empezaste a trabajar con un cliente.",
      vat: "Registrado en IVA",
      vatHint: "Si tu actividad lleva IVA en las facturas. Algunas actividades, como la sanitaria, están exentas.",
      taxRegime: "¿Cómo calculas el IRPF de tu actividad?",
      taxRegimeHint: "Si presentas el Modelo 130 cada trimestre, es estimación directa. Si presentas el Modelo 131, son módulos.",
      taxRegimeDirect: "Estimación directa (lo más habitual)",
      taxRegimeModules: "Módulos (estimación objetiva)",
      taxRegimeModulesNote:
        "NEVIO calcula el Modelo 130 y el Modelo 303 en estimación directa y régimen general de IVA. En módulos tu pago fraccionado es el Modelo 131, que NEVIO no prepara. Puedes seguir usando NEVIO para tus facturas, tus movimientos y tus justificantes, y dejar las declaraciones a nuestro gestor. El IVA de abajo solo es correcto si estás en régimen general de IVA.",
      taxRegimeUnknownNote:
        "Mira qué modelo presentaste el último trimestre: el 130 es estimación directa, el 131 son módulos. Puedes cambiarlo después en Ajustes.",
      vatRegime: "¿En qué régimen de IVA estás?",
      vatRegimeHint: "Si repercutes IVA en tus facturas y presentas el Modelo 303 cada trimestre, es el régimen general.",
      vatRegimeGeneral: "Régimen general (lo más habitual)",
      vatRegimeRecargo: "Recargo de equivalencia",
      vatRegimeSimplificado: "Régimen simplificado",
      vatRegimeAgricultura: "Agricultura, ganadería y pesca (REAGP)",
      vatRegimeOther: "Otro régimen especial",
      vatRegimeUnknown: "No lo sé",
      vatRegimeRecargoNote:
        "NEVIO no prepara el Modelo 303 en recargo de equivalencia. Puedes seguir usando NEVIO para tus facturas, tus movimientos y tus justificantes.",
      vatRegimeSimplificadoNote:
        "NEVIO no prepara el Modelo 303 en régimen simplificado. Puedes seguir usando NEVIO para tus facturas, tus movimientos y tus justificantes.",
      vatRegimeAgriculturaNote:
        "NEVIO no prepara el Modelo 303 en agricultura, ganadería y pesca. Puedes seguir usando NEVIO para tus facturas, tus movimientos y tus justificantes.",
      vatRegimeOtherNote:
        "NEVIO no prepara el Modelo 303 en este régimen especial. Puedes seguir usando NEVIO para tus facturas, tus movimientos y tus justificantes.",
      vatRegimeCaution: "El Modelo 303 solo es correcto en régimen general de IVA.",
      selectAnswer: "Elige una respuesta",
      currency: "Moneda de la actividad",
    },
    review: {
      title: "Revisión",
      lede: "NEVIO guarda este perfil en tu cuenta para mostrarlo en el resumen y en los ajustes. No se envía a ninguna administración tributaria. NEVIO no presenta declaraciones ni paga a nadie por ti.",
      name: "Nombre",
      language: "Idioma",
      country: "País",
      jurisdiction: "Jurisdicción fiscal",
      currency: "Moneda",
      timezone: "Zona horaria",
      salaried: "Por cuenta ajena",
      selfEmployed: "Por cuenta propia",
      income: "Ingreso bruto anual",
      activity: "Actividad",
      registration: "Alta",
      confirm: "Guardar este perfil. Podré cambiarlo más adelante en Ajustes.",
      edit: "Editar",
    },
    back: "Atrás",
    cancel: "Cancelar",
    saving: "Guardando el perfil…",
    save: "Guardar y abrir el resumen",
    continue: "Continuar",
  },
};
