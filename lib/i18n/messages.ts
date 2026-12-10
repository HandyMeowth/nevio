import type { UiLocale } from "@/lib/i18n/locale";

/**
 * Spanish text for the messages that server actions and validators return in English.
 * The English sentence is the key. A message without an entry is shown as it is, in English,
 * so a new message is never hidden or mistranslated.
 */
const spanish: Record<string, string> = {
  // Saved, deleted, kept
  "Account saved.": "Cuenta guardada.",
  "Activity saved.": "Guardado.",
  "Category saved.": "Categoría guardada.",
  "VAT details saved.": "Datos de IVA guardados.",
  "Supplier saved.": "Proveedor guardado.",
  "Suggestions accepted.": "Sugerencias aceptadas.",
  "Nothing left to accept.": "No queda nada por aceptar.",
  "The suggestions could not be saved.": "No se pudieron guardar las sugerencias.",
  "The suggestions could not be prepared.": "No se pudieron preparar las sugerencias.",
  "The supplier details could not be saved.": "No se pudieron guardar los datos del proveedor.",
  "The supplier details could not be read.": "No se pudieron leer los datos del proveedor.",
  "Supplier details are not available yet.": "Los datos del proveedor aún no están disponibles.",
  "Enter the supplier tax id with letters and digits only, such as B12345678.": "Escribe el NIF del proveedor solo con letras y números, como B12345678.",
  "Enter the invoice number in 40 characters at most.": "Escribe el número de factura en 40 caracteres como máximo.",
  "Profile saved.": "Perfil guardado.",
  "Professional details saved.": "Datos profesionales guardados.",
  "Import deleted.": "Importación eliminada.",
  "Import finished.": "Importación terminada.",
  "Rule deleted.": "Regla eliminada.",
  "Transaction deleted.": "Movimiento eliminado.",
  "Your account will be kept.": "Tu cuenta se conserva.",
  "Deletion requested. Your account stays available for 30 days.": "Eliminación solicitada. Tu cuenta sigue disponible 30 días.",
  "No unreviewed movements on this account.": "No hay movimientos sin revisar en esta cuenta.",
  "Nothing new was imported. Those rows are already on this account.": "No se ha importado nada nuevo. Esas filas ya están en esta cuenta.",

  // Could not
  "The VAT details could not be saved.": "No se han podido guardar los datos de IVA.",
  "The VAT totals could not be read.": "No se han podido leer los totales de IVA.",
  "The account could not be found.": "No se ha encontrado la cuenta.",
  "The account could not be saved.": "No se ha podido guardar la cuenta.",
  "The account is missing.": "Falta la cuenta.",
  "The accounts could not be read.": "No se han podido leer las cuentas.",
  "The activity could not be saved.": "No se ha podido guardar.",
  "The business totals could not be read.": "No se han podido leer los totales de la actividad.",
  "The category could not be saved.": "No se ha podido guardar la categoría.",
  "The deletion request could not be cancelled.": "No se ha podido cancelar la solicitud de eliminación.",
  "The deletion request could not be saved.": "No se ha podido guardar la solicitud de eliminación.",
  "The export could not be prepared.": "No se ha podido preparar la descarga.",
  "The form could not be read. Try again.": "No se ha podido leer el formulario. Inténtalo de nuevo.",
  "The import could not be deleted.": "No se ha podido eliminar la importación.",
  "The import could not be saved.": "No se ha podido guardar la importación.",
  "The imports could not be read.": "No se han podido leer las importaciones.",
  "The profile could not be saved.": "No se ha podido guardar el perfil.",
  "The rule could not be deleted.": "No se ha podido eliminar la regla.",
  "The rule could not be saved.": "No se ha podido guardar la regla.",
  "The rules could not be read.": "No se han podido leer las reglas.",
  "The totals could not be read.": "No se han podido leer los totales.",
  "The transaction could not be deleted.": "No se ha podido eliminar el movimiento.",
  "The transactions could not be read.": "No se han podido leer los movimientos.",
  "You do not have permission to change this record.": "No tienes permiso para cambiar este registro.",
  "Sign in to change this account.": "Inicia sesión para cambiar esta cuenta.",

  // Account and password
  "Email or password is incorrect, or the email address is not verified yet.": "El correo o la contraseña no son correctos, o el correo aún no está verificado.",
  "Open the reset link from your email on this device, then choose a new password.": "Abre en este dispositivo el enlace del correo y después elige una nueva contraseña.",
  "The password could not be confirmed.": "No se ha podido confirmar la contraseña.",
  "The password could not be updated. Request a new reset link and try again.": "No se ha podido actualizar la contraseña. Pide un enlace nuevo e inténtalo otra vez.",
  "The password was updated, but the next page could not be opened.": "La contraseña se ha actualizado, pero no se ha podido abrir la página siguiente.",
  "The reset request could not be completed.": "No se ha podido completar la solicitud.",
  "The session could not be started.": "No se ha podido iniciar la sesión.",
  "The sign-up request could not be completed.": "No se ha podido completar el registro.",
  "The account could not be created. If email delivery is not configured in Supabase, set that up and try again.": "No se ha podido crear la cuenta. Inténtalo de nuevo dentro de unos minutos.",
  "Supabase could not start a password reset. Check the development project's email settings and try again.": "No se ha podido enviar el enlace. Inténtalo de nuevo dentro de unos minutos.",
  "Account created. If this Supabase project requires email verification, use the link it sends. NEVIO does not send that email itself, and delivery works only when the project's email settings are configured.":
    "Cuenta creada. Revisa tu correo y abre el enlace de confirmación para poder iniciar sesión.",
  "If an account exists for that email, Supabase will send a reset link when email delivery is configured. NEVIO does not send the email itself.":
    "Si existe una cuenta con ese correo, recibirás un enlace para restablecer la contraseña.",
  "Passwords do not match.": "Las contraseñas no coinciden.",
  "Use at least 8 characters.": "Usa al menos 8 caracteres.",
  "Include at least one letter.": "Incluye al menos una letra.",
  "Include at least one number.": "Incluye al menos un número.",
  "Enter a valid email address.": "Escribe un correo electrónico válido.",
  "Enter your password.": "Escribe tu contraseña.",
  "Enter your name.": "Escribe tu nombre.",
  "Enter a name.": "Escribe un nombre.",
  "Enter the name you want NEVIO to use.": "Escribe el nombre que quieres que use NEVIO.",

  // Profile and professional details
  "Select a country.": "Elige un país.",
  "Select a currency.": "Elige una moneda.",
  "Select a language.": "Elige un idioma.",
  "Select a tax jurisdiction.": "Elige una jurisdicción fiscal.",
  "Select a time zone.": "Elige una zona horaria.",
  "Select a registration status.": "Elige una situación de alta.",
  "Select whether this activity is VAT registered.": "Indica si esta actividad está registrada en IVA.",
  "Select how your income tax is worked out.": "Indica cómo se calcula el IRPF de tu actividad.",
  "Select which VAT regime you are in.": "Indica en qué régimen de IVA estás.",
  "Select salaried work, self-employment, or confirm that you will configure this later.":
    "Elige trabajo por cuenta ajena, por cuenta propia, o confirma que lo configurarás más adelante.",
  "Add the employment details, or turn off salaried work.": "Añade los datos del empleo o desmarca el trabajo por cuenta ajena.",
  "Add the self-employment details, or turn off self-employment.": "Añade los datos de la actividad o desmarca la actividad por cuenta propia.",
  "Employment details require salaried work.": "Los datos de empleo requieren marcar el trabajo por cuenta ajena.",
  "Self-employment details require self-employed work.": "Los datos de la actividad requieren marcar la actividad por cuenta propia.",
  "Describe the self-employed activity.": "Describe la actividad por cuenta propia.",
  "Confirm that you understand this limit before continuing.": "Confirma que entiendes este límite antes de continuar.",
  "Confirm the summary before saving.": "Confirma el resumen antes de guardar.",
  "Enter a real date as YYYY-MM-DD.": "Escribe una fecha real con el formato AAAA-MM-DD.",
  "Enter an amount with up to 2 decimal places, or leave it empty.": "Escribe un importe con 2 decimales como máximo, o déjalo vacío.",
  "Save a supported tax jurisdiction on your profile before editing professional details.":
    "Guarda una jurisdicción fiscal disponible en tu perfil antes de editar los datos profesionales.",

  // Transactions and import
  "Choose a CSV file.": "Elige un archivo CSV.",
  "Choose a category.": "Elige una categoría.",
  "Choose an account.": "Elige una cuenta.",
  "Choose the VAT of this movement.": "Elige el IVA de este movimiento.",
  "Choose the withholding of this movement.": "Elige la retención de este movimiento.",
  "Columns must be distinct.": "Las columnas deben ser distintas.",
  "The column mapping is invalid.": "La asignación de columnas no es válida.",
  "A mapped column is missing.": "Falta una columna asignada.",
  "Enter the last four characters, or leave this empty.": "Escribe los cuatro últimos caracteres, o déjalo vacío.",
  "The file is larger than 5 MB.": "El archivo supera los 5 MB.",
  "The file could not be read.": "No se ha podido leer el archivo.",
  "The file has more than 10,000 rows.": "El archivo tiene más de 10.000 filas.",
  "The file has no data rows.": "El archivo no tiene filas de datos.",
  "The file has no header row.": "El archivo no tiene fila de cabecera.",
  "The header row is invalid.": "La fila de cabecera no es válida.",
  "The amount is ambiguous.": "El importe es ambiguo.",
  "The amount is invalid.": "El importe no es válido.",
  "The amount is missing.": "Falta el importe.",
  "The amount is zero.": "El importe es cero.",
  "The balance is invalid.": "El saldo no es válido.",
  "The date is invalid.": "La fecha no es válida.",
  "The date is missing.": "Falta la fecha.",
  "The value date is invalid.": "La fecha valor no es válida.",
  "The description is missing.": "Falta la descripción.",
  "The debit and credit amounts conflict.": "Los importes de cargo y abono se contradicen.",
  "The period is invalid.": "El periodo no es válido.",

  // Estimates
  "Check the highlighted amounts.": "Revisa los importes marcados.",
  "Check the highlighted fields.": "Revisa los campos marcados.",
  "Enter an amount such as 1234,56 or 1,234.56.": "Escribe un importe como 1234,56.",
  "Enter an amount. Use 0,00 or 0.00 if there is nothing to report.": "Escribe un importe. Pon 0,00 si no hay nada que declarar.",
  "Enter zero or a positive amount.": "Escribe cero o un importe positivo.",
  "This amount is ambiguous. Use a format such as 1.234,56 or 1,234.56.": "Este importe es ambiguo. Usa un formato como 1.234,56.",
  "This amount is too large.": "Este importe es demasiado grande.",
  "An amount is too large to estimate.": "Un importe es demasiado grande para estimarlo.",
  "Credits from earlier periods have to be zero or a positive amount.": "Las cuotas a compensar deben ser cero o un importe positivo.",
  "Choose a quarter of 2026.": "Elige un trimestre de 2026.",
  "Enter the credits as zero or a positive amount, such as 0,00 or 150,00.": "Indica las cuotas a compensar como cero o un importe positivo, por ejemplo 0,00 o 150,00.",
  "Modelo 130 estimates are available for Spain only.": "Las estimaciones del Modelo 130 solo están disponibles para España.",
  "RETA estimates are available for Spain only.": "Las estimaciones del RETA solo están disponibles para España.",
  "NEVIO can estimate Modelo 130 for the fourth quarter of 2026 only.": "NEVIO solo puede estimar el Modelo 130 del cuarto trimestre de 2026.",
  "NEVIO can estimate Modelo 303 for the quarters of 2026 only.": "NEVIO solo puede estimar el Modelo 303 de los trimestres de 2026.",
  "The 2027 contribution tables are not published yet.": "Las tablas de cotización de 2027 aún no se han publicado.",
  "The reviewed 2026 Modelo 130 rules are not available.": "Las reglas revisadas del Modelo 130 de 2026 no están disponibles.",
  "The reviewed 2026 RETA rules are not available.": "Las reglas revisadas del RETA de 2026 no están disponibles.",
  "The calculation date is not a calendar date.": "La fecha de cálculo no es una fecha válida.",
  "Say whether quarter 1 was filed.": "Indica si se presentó el trimestre 1.",
  "Say whether quarter 2 was filed.": "Indica si se presentó el trimestre 2.",
  "Say whether quarter 3 was filed.": "Indica si se presentó el trimestre 3.",
  "Say whether the simplified modality applies.": "Indica si aplica la estimación directa simplificada.",
  "Say whether you use the simplified modality.": "Indica si usas la estimación directa simplificada.",
  "Say whether there was activity in the previous year.": "Indica si hubo actividad el año anterior.",
  "Say whether you had activity in the previous year.": "Indica si tuviste actividad el año anterior.",
  "Say whether you are a company partner.": "Indica si eres autónomo societario.",

  // Tax situation
  "Saved.": "Guardado.",
  "Sign in to change this.": "Inicia sesión para cambiar esto.",
  "Check the year of birth.": "Revisa el año de nacimiento.",
  "Select the community you live in.": "Elige la comunidad en la que vives.",
  "Your tax situation could not be saved.": "No se ha podido guardar la situación fiscal.",
  "Your yearly figures could not be saved.": "No se han podido guardar las cifras del año.",
  "The database does not have the yearly figures table yet. Apply the annual tax entries migration.":
    "La base de datos todavía no tiene la tabla de las cifras del año. Aplica la migración de las cifras anuales.",
  "Enter an amount, for example 1.234,56.": "Escribe un importe, por ejemplo 1.234,56.",
  "Enter an amount in euros.": "Escribe un importe en euros.",
  "An amount cannot be negative.": "Un importe no puede ser negativo.",
  "Check that amount.": "Revisa ese importe.",
  "Enter the income these withholdings were taken from.": "Indica el rendimiento del que salen estas retenciones.",
  "Enter the savings income these withholdings were taken from.":
    "Indica las rentas del ahorro de las que salen estas retenciones.",
  "That is more dependants than NEVIO can record.": "Son más personas a cargo de las que NEVIO puede anotar.",
  "The Basque Country and Navarre raise their own income tax, which NEVIO does not cover.":
    "El País Vasco y Navarra tienen su propio impuesto sobre la renta, que NEVIO no cubre.",
  "The database does not have the household tables yet. Apply the household and community migration.":
    "La base de datos todavía no tiene las tablas del hogar. Aplica la migración del hogar y de la comunidad.",
  "Tell NEVIO which autonomous community you live in: the tax depends on it.":
    "Indica a NEVIO en qué comunidad autónoma vives: el impuesto depende de ello.",
  "NEVIO has no business movements for this year yet, so there is nothing to estimate.":
    "NEVIO aún no tiene movimientos de la actividad de este año, así que no hay nada que estimar.",
  "The rules for that year are not available, so NEVIO does not estimate it.":
    "Las reglas de ese año no están disponibles, así que NEVIO no lo estima.",
  "The rules for this year are not available.": "Las reglas de este año no están disponibles.",
};

const patterns: readonly { test: RegExp; render: (match: RegExpExecArray) => string }[] = [
  {
    test: /^Marked (\d+) unreviewed movements as (business|personal)\.$/,
    render: (match) => `${match[1]} movimientos sin revisar marcados como ${match[2] === "business" ? "actividad" : "personales"}.`,
  },
  { test: /^Use (\d+) characters or fewer\.$/, render: (match) => `Usa ${match[1]} caracteres como máximo.` },
];

/** A returned message in the reader's language. Unknown messages come back unchanged. */
export function translateMessage(message: string, locale: UiLocale): string {
  if (locale === "en" || message === "") {
    return message;
  }
  const exact = spanish[message];
  if (exact) {
    return exact;
  }
  for (const pattern of patterns) {
    const match = pattern.test.exec(message);
    if (match) {
      return pattern.render(match);
    }
  }
  return message;
}

/** The same for an action state: its message and each of its field errors. */
export function translateState<T extends { message?: string; fieldErrors?: Partial<Record<string, string>> }>(state: T, locale: UiLocale): T {
  if (locale === "en") {
    return state;
  }
  const next: T = { ...state };
  if (typeof state.message === "string") {
    next.message = translateMessage(state.message, locale);
  }
  if (state.fieldErrors) {
    const fieldErrors: Partial<Record<string, string>> = {};
    for (const [key, value] of Object.entries(state.fieldErrors)) {
      fieldErrors[key] = typeof value === "string" ? translateMessage(value, locale) : value;
    }
    next.fieldErrors = fieldErrors as T["fieldErrors"];
  }
  return next;
}

export function translateErrors(errors: Record<string, string>, locale: UiLocale): Record<string, string> {
  if (locale === "en") {
    return errors;
  }
  const next: Record<string, string> = {};
  for (const [key, value] of Object.entries(errors)) {
    next[key] = translateMessage(value, locale);
  }
  return next;
}
