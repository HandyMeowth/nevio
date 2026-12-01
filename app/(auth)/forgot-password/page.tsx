import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthScreen } from "@/features/auth/components/AuthScreen";
import { ForgotPasswordForm } from "@/features/auth/components/AuthForms";
import { getSessionContext } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Forgot password",
};

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<p className="px-5 py-8 text-sm text-muted">Loading password reset…</p>}>
      <ForgotPasswordContent />
    </Suspense>
  );
}

async function ForgotPasswordContent() {
  const context = await getSessionContext();
  if (context) {
    redirect("/overview");
  }

  return (
    <AuthScreen
      title="Reset your password"
      lede="Enter the email on the account. If Supabase email is configured, it sends the reset link. NEVIO does not ask you to paste the link or a one-time code."
      footer={
        <p>
          <Link href="/sign-in" className="font-semibold text-navy underline decoration-line underline-offset-4">
            Back to sign in
          </Link>
        </p>
      }
    >
      <ForgotPasswordForm />
    </AuthScreen>
  );
}
