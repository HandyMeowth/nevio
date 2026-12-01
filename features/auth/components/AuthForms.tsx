"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, describedBy } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { forgotPasswordAction, resetPasswordAction, signInAction, signUpAction } from "@/features/auth/services/actions";
import { idleAuthState, type AuthFormState } from "@/features/auth/schema";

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

export function SignInForm({ next, notice }: { next: string; notice?: string }) {
  const [state, action, pending] = useActionState(signInAction, idleAuthState);
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage state={state} />
      {notice === "unconfigured" ? (
        <p className="rounded-control bg-coral-soft px-3 py-3 text-sm leading-6 text-coral-ink" role="alert">
          Supabase is not configured. Add the development URL and anon key before signing in.
        </p>
      ) : null}
      {notice === "callback" ? (
        <p className="rounded-control bg-coral-soft px-3 py-3 text-sm leading-6 text-coral-ink" role="alert">
          That email link is invalid or has expired. Request a new one.
        </p>
      ) : null}
      <input type="hidden" name="next" value={next} />
      <Field id="email" label="Email" error={state.fieldErrors?.email}>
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
      <Field id="password" label="Password" error={state.fieldErrors?.password}>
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
          {pending ? "Signing in…" : "Sign in"}
        </Button>
        <Link href="/forgot-password" className="text-sm font-semibold text-navy underline decoration-line underline-offset-4">
          Forgot password
        </Link>
      </div>
    </form>
  );
}

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUpAction, idleAuthState);
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage state={state} />
      <Field id="displayName" label="Your name" error={state.fieldErrors?.displayName}>
        <Input id="displayName" name="displayName" autoComplete="name" required aria-invalid={Boolean(state.fieldErrors?.displayName)} />
      </Field>
      <Field id="email" label="Email" error={state.fieldErrors?.email}>
        <Input id="email" name="email" type="email" autoComplete="email" required aria-invalid={Boolean(state.fieldErrors?.email)} />
      </Field>
      <Field id="password" label="Password" hint="At least 8 characters, with one letter and one number." error={state.fieldErrors?.password}>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          aria-invalid={Boolean(state.fieldErrors?.password)}
          aria-describedby={describedBy("password", "At least 8 characters, with one letter and one number.", state.fieldErrors?.password)}
        />
      </Field>
      <Field id="confirmPassword" label="Confirm password" error={state.fieldErrors?.confirmPassword}>
        <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required aria-invalid={Boolean(state.fieldErrors?.confirmPassword)} />
      </Field>
      <Button type="submit" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(forgotPasswordAction, idleAuthState);
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage state={state} />
      <Field id="email" label="Email" error={state.fieldErrors?.email}>
        <Input id="email" name="email" type="email" autoComplete="email" required aria-invalid={Boolean(state.fieldErrors?.email)} />
      </Field>
      <Button type="submit" disabled={pending || state.status === "success"}>
        {pending ? "Requesting link…" : "Send reset link"}
      </Button>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState(resetPasswordAction, idleAuthState);
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage state={state} />
      <Field id="password" label="New password" hint="At least 8 characters, with one letter and one number." error={state.fieldErrors?.password}>
        <Input id="password" name="password" type="password" autoComplete="new-password" required aria-invalid={Boolean(state.fieldErrors?.password)} />
      </Field>
      <Field id="confirmPassword" label="Confirm new password" error={state.fieldErrors?.confirmPassword}>
        <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required aria-invalid={Boolean(state.fieldErrors?.confirmPassword)} />
      </Field>
      <Button type="submit" disabled={pending}>
        {pending ? "Updating…" : "Update password"}
      </Button>
    </form>
  );
}
