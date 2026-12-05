import type { UiLocale } from "@/lib/i18n/locale";

/** Text of the Settings pages. Field labels shared with the welcome wizard come from the onboarding dictionary. */
export type SettingsText = {
  eyebrow: string;
  index: {
    profile: string;
    professional: string;
    dataTitle: string;
    dataBody: string;
    downloadJson: string;
    downloadCsv: string;
    deleteTitle: string;
    deleteBody: string;
    goToExport: string;
  };
  remove: {
    already: string;
    password: string;
    passwordHint: string;
    checking: string;
    submit: string;
  };
  foundation: {
    title: string;
    lede: string;
    account: string;
    accountSummary: string;
    jurisdiction: string;
    jurisdictionTitle: string;
    jurisdictionBody: string;
    publicSettings: string;
    status: Record<"unconfigured" | "configured" | "invalid", string>;
    publicNote: string;
    secrets: string;
    serviceRole: (set: boolean) => string;
    secretsNote: (openAi: boolean, cron: boolean) => string;
  };
  profile: {
    title: string;
    lede: string;
    editProfessional: string;
    email: (email: string) => string;
    emailMissing: string;
    name: string;
    jurisdictionHint: string;
    saving: string;
    save: string;
  };
  professional: {
    title: string;
    lede: string;
    editProfile: string;
    stored: (jurisdiction: string) => string;
    situation: string;
    ownerLater: string;
    incomeHint: string;
    save: string;
  };
  taxSituation: {
    title: string;
    lede: string;
    community: string;
    communityHint: string;
    communityPlaceholder: string;
    birthYear: string;
    birthYearHint: string;
    disabilityQuestion: string;
    dependantsQuestion: string;
    modalityQuestion: string;
    modalityUnknown: string;
    modalityHint: string;
    yes: string;
    no: string;
    disability: string;
    disabilityNone: string;
    disabilityStandard: string;
    disabilitySevere: string;
    needsAssistance: string;
    needsAssistanceHint: string;
    trust: string;
    listedCounts: string;
    addMember: string;
    removeMember: string;
    memberLabel: (index: number) => string;
    relation: string;
    descendant: string;
    ascendant: string;
    memberBirthYear: string;
    shared: string;
    sharedHint: string;
    memberDisability: string;
    memberNeedsAssistance: string;
    save: string;
    saving: string;
    back: string;
  };
};

export const settingsText: Record<UiLocale, SettingsText> = {
  en: {
    eyebrow: "Settings",
    index: {
      profile: "Profile",
      professional: "Professional details",
      dataTitle: "Your data",
      dataBody: "Download a copy of your profile, work situation, accounts, imports, transactions, rules, clients and invoices. JSON includes all of them. CSV is the transactions.",
      downloadJson: "Download JSON",
      downloadCsv: "Download CSV",
      deleteTitle: "Delete account",
      deleteBody:
        "Spanish law asks you to keep supporting records for four to six years. Download a copy before you continue. Nothing is erased today. The account stays available for 30 days, and you can cancel until then.",
      goToExport: "Go to your export",
    },
    remove: {
      already: "A deletion request is already in progress. Use Keep my account in the banner to cancel it.",
      password: "Password",
      passwordHint: "This confirms the request. Nothing is erased today.",
      checking: "Checking…",
      submit: "Delete my account",
    },
    foundation: {
      title: "Foundation",
      lede: "Profile and professional details are saved on your account. This section also reports whether services are present, without showing secret values.",
      account: "Account",
      accountSummary: "Accounts use Supabase Auth. NEVIO does not store passwords.",
      jurisdiction: "Jurisdiction",
      jurisdictionTitle: "Spain, estimates only",
      jurisdictionBody: "Spain is the first jurisdiction covered. Its 2026 figures are estimates, and no other country is supported.",
      publicSettings: "Supabase public settings",
      status: { unconfigured: "Not configured", configured: "Configured", invalid: "Invalid" },
      publicNote: "URL and anon key only. The service role key is never shown.",
      secrets: "Server secrets",
      serviceRole: (set) => `Service role ${set ? "is set" : "is not set"}`,
      secretsNote: (openAi, cron) =>
        `OpenAI key ${openAi ? "is set" : "is not set"}. Cron secret ${cron ? "is set" : "is not set"}. None of these values is displayed. NEVIO AI calls the model only after you agree on its page.`,
    },
    profile: {
      title: "Profile",
      lede: "Name, language, country, and tax jurisdiction. Country and jurisdiction stay explicit choices.",
      editProfessional: "Edit professional details",
      email: (email) => `Sign-in email: ${email}. Email changes are not available here.`,
      emailMissing: "Not available",
      name: "Name",
      jurisdictionHint: "Changing this does not turn tax rules on.",
      saving: "Saving…",
      save: "Save profile",
    },
    professional: {
      title: "Professional details",
      lede: "Salaried work and self-employment can be saved together. Employer and income stay optional.",
      editProfile: "Edit profile",
      stored: (jurisdiction) => `Self-employment is stored under the tax jurisdiction on your profile (${jurisdiction}). Business owner remains unavailable.`,
      situation: "Situation",
      ownerLater: "Business owner · Later",
      incomeHint: "Optional. This stays the amount you type.",
      save: "Save professional details",
    },
    taxSituation: {
      title: "Tax situation",
      lede: "The community you live in and your year of birth. Disability and people in your care stay closed unless you answer yes.",
      community: "Autonomous community",
      communityHint: "The Basque Country and Navarre are not listed. They raise their own income tax, which NEVIO does not cover.",
      communityPlaceholder: "Select your community",
      birthYear: "Year of birth",
      birthYearHint: "Age is taken on 31 December of the tax year.",
      disabilityQuestion: "Do you have a recognized disability?",
      dependantsQuestion: "Do you have people in your care?",
      modalityQuestion: "Do you pay tax under simplified direct estimation?",
      modalityUnknown: "I don't know",
      modalityHint:
        "Most self-employed people use this modality. If you do not know, NEVIO assumes it and says so.",
      yes: "Yes",
      no: "No",
      disability: "Degree",
      disabilityNone: "No degree",
      disabilityStandard: "From 33%",
      disabilitySevere: "65% or more",
      needsAssistance: "Do you need help from another person, or have reduced mobility?",
      needsAssistanceHint: "A degree of 65% or more already includes this amount.",
      trust: "NEVIO does not check these conditions. An ascendant counts when they live with you, are over 65 or have a disability, and earn under 8,000 euros a year. A descendant counts when they are under 25 or have a disability, live with you, and earn under 8,000 euros. The Comunitat Valenciana adds its own income condition for ascendants, which is not checked either.",
      listedCounts: "Anyone listed here is saved with this form. Remove a person you do not want to keep. With no year of birth, the age amounts are left out.",
      addMember: "Add a person",
      removeMember: "Remove",
      memberLabel: (index) => `Person ${index}`,
      relation: "Relationship",
      descendant: "Descendant",
      ascendant: "Ascendant",
      memberBirthYear: "Year of birth",
      shared: "Does someone else also claim this person?",
      sharedHint: "The amount is then split in half.",
      memberDisability: "Disability",
      memberNeedsAssistance: "Do they need help from another person, or have reduced mobility?",
      save: "Save tax situation",
      saving: "Saving…",
      back: "Back to settings",
    },
  },
  es: {
    eyebrow: "Ajustes",
    index: {
      profile: "Perfil",
      professional: "Datos profesionales",
      dataTitle: "Tus datos",
      dataBody: "Descarga una copia de tu perfil, tu situación laboral, tus cuentas, importaciones, movimientos, reglas, clientes y facturas. El JSON lo incluye todo. El CSV son los movimientos.",
      downloadJson: "Descargar JSON",
      downloadCsv: "Descargar CSV",
      deleteTitle: "Eliminar la cuenta",
      deleteBody:
        "La ley española te pide conservar los justificantes entre cuatro y seis años. Descarga una copia antes de continuar. Hoy no se borra nada. La cuenta sigue disponible 30 días y puedes cancelar hasta entonces.",
      goToExport: "Ir a la descarga",
    },
    remove: {
      already: "Ya hay una solicitud de eliminación en curso. Usa «Conservar mi cuenta» en el aviso superior para cancelarla.",
      password: "Contraseña",
      passwordHint: "Confirma la solicitud. Hoy no se borra nada.",
      checking: "Comprobando…",
      submit: "Eliminar mi cuenta",
    },
    foundation: {
      title: "Estado del servicio",
      lede: "El perfil y los datos profesionales están guardados en tu cuenta. Esta sección indica también si los servicios están configurados, sin mostrar ningún valor secreto.",
      account: "Cuenta",
      accountSummary: "Las cuentas usan Supabase Auth. NEVIO no guarda contraseñas.",
      jurisdiction: "Jurisdicción",
      jurisdictionTitle: "España, solo estimaciones",
      jurisdictionBody: "España es la primera jurisdicción cubierta. Sus cifras de 2026 son estimaciones, y no hay ningún otro país disponible.",
      publicSettings: "Ajustes públicos de Supabase",
      status: { unconfigured: "Sin configurar", configured: "Configurado", invalid: "No válido" },
      publicNote: "Solo la URL y la clave pública. La clave de servicio no se muestra nunca.",
      secrets: "Secretos del servidor",
      serviceRole: (set) => `Clave de servicio ${set ? "configurada" : "sin configurar"}`,
      secretsNote: (openAi, cron) =>
        `Clave de OpenAI ${openAi ? "configurada" : "sin configurar"}. Secreto del cron ${cron ? "configurado" : "sin configurar"}. No se muestra ninguno de estos valores. NEVIO AI solo llama al modelo después de que lo aceptes en su página.`,
    },
    profile: {
      title: "Perfil",
      lede: "Nombre, idioma, país y jurisdicción fiscal. El país y la jurisdicción los eliges tú.",
      editProfessional: "Editar los datos profesionales",
      email: (email) => `Correo de acceso: ${email}. Aquí no se puede cambiar el correo.`,
      emailMissing: "No disponible",
      name: "Nombre",
      jurisdictionHint: "Cambiarla no activa ninguna regla fiscal.",
      saving: "Guardando…",
      save: "Guardar perfil",
    },
    professional: {
      title: "Datos profesionales",
      lede: "El trabajo por cuenta ajena y la actividad por cuenta propia se pueden guardar a la vez. El empleador y los ingresos son opcionales.",
      editProfile: "Editar el perfil",
      stored: (jurisdiction) => `La actividad por cuenta propia se guarda en la jurisdicción fiscal de tu perfil (${jurisdiction}). El perfil de propietario de empresa aún no está disponible.`,
      situation: "Situación",
      ownerLater: "Propietario de una empresa · Más adelante",
      incomeHint: "Opcional. Se guarda tal cual lo escribes.",
      save: "Guardar los datos profesionales",
    },
    taxSituation: {
      title: "Situación fiscal",
      lede: "La comunidad en la que vives y tu año de nacimiento. La discapacidad y las personas a tu cargo solo se abren si respondes que sí.",
      community: "Comunidad autónoma",
      communityHint: "El País Vasco y Navarra no están en la lista. Tienen su propio impuesto sobre la renta, que NEVIO no cubre.",
      communityPlaceholder: "Elige tu comunidad",
      birthYear: "Año de nacimiento",
      birthYearHint: "La edad se toma el 31 de diciembre del año del impuesto.",
      disabilityQuestion: "¿Tienes una discapacidad reconocida?",
      dependantsQuestion: "¿Tienes personas a tu cargo?",
      modalityQuestion: "¿Tributas en estimación directa simplificada?",
      modalityUnknown: "No lo sé",
      modalityHint:
        "La mayoría de los autónomos tributan en esta modalidad. Si no lo sabes, NEVIO la supone y te lo indica.",
      yes: "Sí",
      no: "No",
      disability: "Grado",
      disabilityNone: "Sin grado",
      disabilityStandard: "A partir del 33 %",
      disabilitySevere: "Del 65 % o más",
      needsAssistance: "¿Necesitas ayuda de otra persona o tienes la movilidad reducida?",
      needsAssistanceHint: "Un grado del 65 % o más ya incluye este importe.",
      trust: "NEVIO no comprueba estas condiciones. Un ascendiente cuenta si vive contigo, tiene más de 65 años o una discapacidad, y gana menos de 8.000 euros al año. Un descendiente cuenta si es menor de 25 años o tiene una discapacidad, vive contigo y gana menos de 8.000 euros. La Comunitat Valenciana añade su propia condición de renta para los ascendientes, que tampoco se comprueba.",
      listedCounts: "Quien esté en esta lista se guarda con el formulario. Quita a quien no quieras conservar. Sin año de nacimiento, los importes por edad no se aplican.",
      addMember: "Añadir una persona",
      removeMember: "Quitar",
      memberLabel: (index) => `Persona ${index}`,
      relation: "Parentesco",
      descendant: "Descendiente",
      ascendant: "Ascendiente",
      memberBirthYear: "Año de nacimiento",
      shared: "¿Otra persona también la declara?",
      sharedHint: "En ese caso el importe se reparte a la mitad.",
      memberDisability: "Discapacidad",
      memberNeedsAssistance: "¿Necesita ayuda de otra persona o tiene la movilidad reducida?",
      save: "Guardar la situación fiscal",
      saving: "Guardando…",
      back: "Volver a ajustes",
    },
  },
};
