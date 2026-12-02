import type { UiLocale } from "@/lib/i18n/locale";

/** Text of the sign-in, sign-up and password screens. Plain data, so client components can import it. */
export type AuthText = {
  signIn: { title: string; lede: string; newHere: string; create: string };
  signUp: { title: string; lede: string; already: string; signIn: string };
  forgot: { title: string; lede: string; back: string };
  reset: { title: string; lede: string; needLink: string; another: string };
  form: {
    unconfigured: string;
    badLink: string;
    email: string;
    password: string;
    signingIn: string;
    signIn: string;
    forgot: string;
    name: string;
    passwordHint: string;
    confirm: string;
    creating: string;
    create: string;
    requesting: string;
    sendLink: string;
    newPassword: string;
    confirmNew: string;
    updating: string;
    update: string;
  };
};

export const authText: Record<UiLocale, AuthText> = {
  en: {
    signIn: {
      title: "Sign in",
      lede: "Use the email and password for your NEVIO account. Do not type a bank password, a tax-portal password, or a one-time code here.",
      newHere: "New to NEVIO?",
      create: "Create an account",
    },
    signUp: {
      title: "Create your account",
      lede: "NEVIO stores the password with Supabase Auth, not in an application table. Email delivery depends on the Supabase project's own email settings.",
      already: "Already have an account?",
      signIn: "Sign in",
    },
    forgot: {
      title: "Reset your password",
      lede: "Enter the email on the account. If Supabase email is configured, it sends the reset link. NEVIO does not ask you to paste the link or a one-time code.",
      back: "Back to sign in",
    },
    reset: {
      title: "Choose a new password",
      lede: "Open this page from the reset link while that link's session is still valid. There is no field for a one-time code.",
      needLink: "Need a new link?",
      another: "Request another reset",
    },
    form: {
      unconfigured: "Supabase is not configured. Add the development URL and anon key before signing in.",
      badLink: "That email link is invalid or has expired. Request a new one.",
      email: "Email",
      password: "Password",
      signingIn: "Signing in…",
      signIn: "Sign in",
      forgot: "Forgot password",
      name: "Your name",
      passwordHint: "At least 8 characters, with one letter and one number.",
      confirm: "Confirm password",
      creating: "Creating account…",
      create: "Create account",
      requesting: "Requesting link…",
      sendLink: "Send reset link",
      newPassword: "New password",
      confirmNew: "Confirm new password",
      updating: "Updating…",
      update: "Update password",
    },
  },
  es: {
    signIn: {
      title: "Iniciar sesión",
      lede: "Usa el correo y la contraseña de tu cuenta de NEVIO. No escribas aquí la contraseña de tu banco, la de la sede de Hacienda ni un código de un solo uso.",
      newHere: "¿Aún no tienes cuenta?",
      create: "Crear una cuenta",
    },
    signUp: {
      title: "Crea tu cuenta",
      lede: "Tu contraseña la guarda el servicio de autenticación, no una tabla de la aplicación. Recibirás un correo para confirmar tu dirección.",
      already: "¿Ya tienes cuenta?",
      signIn: "Iniciar sesión",
    },
    forgot: {
      title: "Restablecer tu contraseña",
      lede: "Indica el correo de la cuenta y te enviaremos un enlace para restablecerla. NEVIO nunca te pide que pegues el enlace ni un código de un solo uso.",
      back: "Volver a iniciar sesión",
    },
    reset: {
      title: "Elige una nueva contraseña",
      lede: "Abre esta página desde el enlace del correo mientras siga siendo válido. No hay ningún campo para un código de un solo uso.",
      needLink: "¿Necesitas otro enlace?",
      another: "Pedir otro enlace",
    },
    form: {
      unconfigured: "Supabase no está configurado. Añade la URL de desarrollo y la clave pública antes de iniciar sesión.",
      badLink: "Ese enlace del correo no es válido o ha caducado. Pide uno nuevo.",
      email: "Correo electrónico",
      password: "Contraseña",
      signingIn: "Iniciando sesión…",
      signIn: "Iniciar sesión",
      forgot: "He olvidado mi contraseña",
      name: "Tu nombre",
      passwordHint: "Al menos 8 caracteres, con una letra y un número.",
      confirm: "Confirmar contraseña",
      creating: "Creando la cuenta…",
      create: "Crear cuenta",
      requesting: "Pidiendo el enlace…",
      sendLink: "Enviar enlace",
      newPassword: "Nueva contraseña",
      confirmNew: "Confirmar la nueva contraseña",
      updating: "Actualizando…",
      update: "Actualizar contraseña",
    },
  },
};
