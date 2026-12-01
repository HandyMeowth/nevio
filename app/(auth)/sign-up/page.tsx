import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthScreen } from "@/features/auth/components/AuthScreen";
import { SignUpForm } from "@/features/auth/components/AuthForms";
import { readAccountSnapshot, ProfileStoreError } from "@/features/profile/services/store";
import { resolvePostAuthPath } from "@/lib/auth/paths";
import { getSessionContext } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Create account",
};

export default function SignUpPage() {
  return (
    <Suspense fallback={<p className="px-5 py-8 text-sm text-muted">Loading account creation…</p>}>
      <SignUpContent />
    </Suspense>
  );
}

async function SignUpContent() {
  const context = await getSessionContext();
  if (context) {
    let onboarded = false;
    try {
      const snapshot = await readAccountSnapshot(context.supabase, context.user.id);
      onboarded = Boolean(snapshot?.profile.onboardingCompletedAt);
    } catch (error) {
      if (error instanceof ProfileStoreError) {
        redirect("/onboarding");
      }
      throw error;
    }
    redirect(resolvePostAuthPath({ requested: "/overview", onboarded }));
  }

  return (
    <AuthScreen
      title="Create your account"
      lede="NEVIO stores the password with Supabase Auth, not in an application table. Email delivery depends on the Supabase project's own email settings."
      footer={
        <p>
          Already have an account?{" "}
          <Link href="/sign-in" className="font-semibold text-navy underline decoration-line underline-offset-4">
            Sign in
          </Link>
        </p>
      }
    >
      <SignUpForm />
    </AuthScreen>
  );
}
