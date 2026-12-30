"use server";

import { redirect } from "next/navigation";
import type { ZodError } from "zod";
import { forgotPasswordSchema, resetPasswordSchema, signInSchema, signUpSchema, type AuthFormState } from "@/features/auth/schema";
import { issueMap } from "@/features/profile/schema";
import { recordSiteEvent } from "@/features/traffic/record";
import { DIRECT_SOURCE, cleanSource } from "@/features/traffic/visits";
import { readAccountSnapshot } from "@/features/profile/services/store";
import { ProfileStoreError } from "@/features/profile/services/store";
import { readSupabasePublicConfig } from "@/lib/env/parse";
import { authRedirectOrigin } from "@/lib/http/origin";
import { resolvePostAuthPath } from "@/lib/auth/paths";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const unconfiguredMessage =
  "Supabase is not configured for this environment. Add the development project URL and anon key to .env.local. NEVIO will not create an account until then.";

const verificationMessage =
  "Account created. If this Supabase project requires email verification, use the link it sends. NEVIO does not send that email itself, and delivery works only when the project's email settings are configured.";

const resetRequestMessage =
  "If an account exists for that email, Supabase will send a reset link when email delivery is configured. NEVIO does not send the email itself.";

async function clientOrMessage(): Promise<{ supabase: Awaited<ReturnType<typeof createSupabaseServerClient>> } | { message: string }> {
  if (!readSupabasePublicConfig(process.env)) {
    return { message: unconfiguredMessage };
  }
  try {
    return { supabase: await createSupabaseServerClient() };
  } catch {
    return { message: unconfiguredMessage };
  }
}

function fieldState(error: ZodError): AuthFormState {
  return {
    status: "error",
    message: "Check the highlighted fields.",
    fieldErrors: issueMap(error),
  };
}

export async function signInAction(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") || undefined,
  });
  if (!parsed.success) {
    return fieldState(parsed.error);
  }

  const client = await clientOrMessage();
  if ("message" in client) {
    return { status: "error", message: client.message };
  }

  const { error } = await client.supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error) {
    return {
      status: "error",
      message: "Email or password is incorrect, or the email address is not verified yet.",
    };
  }

  const { data } = await client.supabase.auth.getUser();
  if (!data.user) {
    return { status: "error", message: "The session could not be started." };
  }

  let onboarded = false;
  try {
    const snapshot = await readAccountSnapshot(client.supabase, data.user.id);
    onboarded = Boolean(snapshot?.profile.onboardingCompletedAt);
  } catch (error) {
    if (error instanceof ProfileStoreError) {
      return { status: "error", message: error.message };
    }
    return { status: "error", message: "The session could not be started." };
  }

  redirect(resolvePostAuthPath({ requested: parsed.data.next, onboarded }));
}

export async function signUpAction(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = signUpSchema.safeParse({
    displayName: formData.get("displayName"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return fieldState(parsed.error);
  }

  const client = await clientOrMessage();
  if ("message" in client) {
    return { status: "error", message: client.message };
  }

  let origin: string;
  try {
    origin = await authRedirectOrigin();
  } catch {
    return { status: "error", message: "The sign-up request could not be completed." };
  }

  const { data, error } = await client.supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { display_name: parsed.data.displayName },
      emailRedirectTo: `${origin}/auth/callback?next=/onboarding`,
    },
  });

  if (error) {
    return {
      status: "error",
      message: "The account could not be created. If email delivery is not configured in Supabase, set that up and try again.",
    };
  }

  // Counts the new account against the site or campaign the visit came from. No link to the account is kept.
  // Supabase answers an already registered email with a user that has no identity: that is not a new account.
  if (data.user && (data.user.identities?.length ?? 0) > 0) {
    await recordSiteEvent({ kind: "signup", path: "/sign-up", source: cleanSource(formData.get("source")) ?? DIRECT_SOURCE, landing: false });
  }

  if (!data.session) {
    return { status: "success", message: verificationMessage };
  }

  redirect("/onboarding");
}

export async function forgotPasswordAction(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return fieldState(parsed.error);
  }

  const client = await clientOrMessage();
  if ("message" in client) {
    return { status: "error", message: client.message };
  }

  let origin: string;
  try {
    origin = await authRedirectOrigin();
  } catch {
    return { status: "error", message: "The reset request could not be completed." };
  }

  const { error } = await client.supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });
  if (error) {
    return {
      status: "error",
      message: "Supabase could not start a password reset. Check the development project's email settings and try again.",
    };
  }

  return { status: "success", message: resetRequestMessage };
}

export async function resetPasswordAction(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return fieldState(parsed.error);
  }

  const client = await clientOrMessage();
  if ("message" in client) {
    return { status: "error", message: client.message };
  }

  const { data } = await client.supabase.auth.getUser();
  if (!data.user) {
    return {
      status: "error",
      message: "Open the reset link from your email on this device, then choose a new password.",
    };
  }

  const { error } = await client.supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    return { status: "error", message: "The password could not be updated. Request a new reset link and try again." };
  }

  let onboarded = false;
  try {
    const snapshot = await readAccountSnapshot(client.supabase, data.user.id);
    onboarded = Boolean(snapshot?.profile.onboardingCompletedAt);
  } catch (error) {
    if (error instanceof ProfileStoreError) {
      return { status: "error", message: error.message };
    }
    return { status: "error", message: "The password was updated, but the next page could not be opened." };
  }

  redirect(resolvePostAuthPath({ requested: "/overview", onboarded }));
}

export async function signOutAction(): Promise<void> {
  if (readSupabasePublicConfig(process.env)) {
    try {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    } catch {
      // Signing out still returns the person to the public introduction.
    }
  }
  redirect("/");
}
