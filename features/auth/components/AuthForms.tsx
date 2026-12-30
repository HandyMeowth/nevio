"use client";

import Link from "next/link";
import { useActionState, useMemo, useRef } from "react";
import { Button } from "@/components/ui/button";
import { currentVisitSource } from "@/components/visit-beacon";
import { Field, describedBy } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { forgotPasswordAction, resetPasswordAction, signInAction, signUpAction } from "@/features/auth/services/actions";
import { idleAuthState, type AuthFormState } from "@/features/auth/schema";
import { authText } from "@/lib/i18n/auth";
import { translateState } from "@/lib/i18n/messages";
import { uiLocale } from "@/lib/i18n/locale";

function FormMessage({ state }: { state: AuthFormState }) {
  if (!state.message) {
    return null;
  }
  const tone = state.status === "success" ? "bg-sage-soft text-sage-ink" : "bg-coral-soft text-coral-ink";
  return (
    <p className={`rounded-control px-3 py-3 text-sm leading-6 ${tone}`} role={state.status === "error" ? "alert" : "status"}>
      {state.message}
    </p>
  );
}

export function SignInForm({ next, notice, locale }: { next: string; notice?: string; locale: string }) {
  const t = authText[uiLocale(locale)].form;
  const [rawState, action, pending] = useActionState(signInAction, idleAuthState);
  const state = useMemo(() => translateState(rawState, uiLocale(locale)), [rawState, locale]);
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage state={state} />
      {notice === "unconfigured" ? (
        <p className="rounded-control bg-coral-soft px-3 py-3 text-sm leading-6 text-coral-ink" role="alert">
          {t.unconfigured}
        </p>
      ) : null}
      {notice === "callback" ? (
        <p className="rounded-control bg-coral-soft px-3 py-3 text-sm leading-6 text-coral-ink" role="alert">
          {t.badLink}
        </p>
      ) : null}
      <input type="hidden" name="next" value={next} />
      <Field id="email" label={t.email} error={state.fieldErrors?.email}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={Boolean(state.fieldErrors?.email)}
          aria-describedby={describedBy("email", undefined, state.fieldErrors?.email)}
        />
      </Field>
      <Field id="password" label={t.password} error={state.fieldErrors?.password}>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={Boolean(state.fieldErrors?.password)}
          aria-describedby={describedBy("password", undefined, state.fieldErrors?.password)}
        />
      </Field>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button type="submit" disabled={pending}>
          {pending ? t.signingIn : t.signIn}
        </Button>
        <Link href="/forgot-password" className="text-sm font-semibold text-navy underline decoration-line underline-offset-4">
          {t.forgot}
        </Link>
      </div>
    </form>
  );
}

export function SignUpForm({ locale }: { locale: string }) {
  const t = authText[uiLocale(locale)].form;
  const [rawState, action, pending] = useActionState(signUpAction, idleAuthState);
  // Where this visit came from, read when the form is sent: it lives in memory only.
  const sourceField = useRef<HTMLInputElement>(null);
  const fillSource = () => {
    if (sourceField.current) {
      sourceField.current.value = currentVisitSource() ?? "";
    }
  };
  const state = useMemo(() => translateState(rawState, uiLocale(locale)), [rawState, locale]);
  return (
    <form action={action} onSubmit={fillSource} className="space-y-5" noValidate>
      <input ref={sourceField} type="hidden" name="source" defaultValue="" />
      <FormMessage state={state} />
      <Field id="displayName" label={t.name} error={state.fieldErrors?.displayName}>
        <Input id="displayName" name="displayName" autoComplete="name" required aria-invalid={Boolean(state.fieldErrors?.displayName)} />
      </Field>
      <Field id="email" label={t.email} error={state.fieldErrors?.email}>
        <Input id="email" name="email" type="email" autoComplete="email" required aria-invalid={Boolean(state.fieldErrors?.email)} />
      </Field>
      <Field id="password" label={t.password} hint={t.passwordHint} error={state.fieldErrors?.password}>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          aria-invalid={Boolean(state.fieldErrors?.password)}
          aria-describedby={describedBy("password", t.passwordHint, state.fieldErrors?.password)}
        />
      </Field>
      <Field id="confirmPassword" label={t.confirm} error={state.fieldErrors?.confirmPassword}>
        <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required aria-invalid={Boolean(state.fieldErrors?.confirmPassword)} />
      </Field>
      <Button type="submit" disabled={pending}>
        {pending ? t.creating : t.create}
      </Button>
    </form>
  );
}

export function ForgotPasswordForm({ locale }: { locale: string }) {
  const t = authText[uiLocale(locale)].form;
  const [rawState, action, pending] = useActionState(forgotPasswordAction, idleAuthState);
  const state = useMemo(() => translateState(rawState, uiLocale(locale)), [rawState, locale]);
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage state={state} />
      <Field id="email" label={t.email} error={state.fieldErrors?.email}>
        <Input id="email" name="email" type="email" autoComplete="email" required aria-invalid={Boolean(state.fieldErrors?.email)} />
      </Field>
      <Button type="submit" disabled={pending || state.status === "success"}>
        {pending ? t.requesting : t.sendLink}
      </Button>
    </form>
  );
}

export function ResetPasswordForm({ locale }: { locale: string }) {
  const t = authText[uiLocale(locale)].form;
  const [rawState, action, pending] = useActionState(resetPasswordAction, idleAuthState);
  const state = useMemo(() => translateState(rawState, uiLocale(locale)), [rawState, locale]);
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage state={state} />
      <Field id="password" label={t.newPassword} hint={t.passwordHint} error={state.fieldErrors?.password}>
        <Input id="password" name="password" type="password" autoComplete="new-password" required aria-invalid={Boolean(state.fieldErrors?.password)} />
      </Field>
      <Field id="confirmPassword" label={t.confirmNew} error={state.fieldErrors?.confirmPassword}>
        <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required aria-invalid={Boolean(state.fieldErrors?.confirmPassword)} />
      </Field>
      <Button type="submit" disabled={pending}>
        {pending ? t.updating : t.update}
      </Button>
    </form>
  );
}
