import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthScreen } from "@/features/auth/components/AuthScreen";
import { ResetPasswordForm } from "@/features/auth/components/AuthForms";

export const metadata: Metadata = {
  title: "Choose a new password",
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<p className="px-5 py-8 text-sm text-muted">Loading password update…</p>}>
      <AuthScreen
        title="Choose a new password"
        lede="Open this page from the reset link while that link's session is still valid. There is no field for a one-time code."
        footer={
          <p>
            Need a new link?{" "}
            <Link href="/forgot-password" className="font-semibold text-navy underline decoration-line underline-offset-4">
              Request another reset
            </Link>
          </p>
        }
      >
        <ResetPasswordForm />
      </AuthScreen>
    </Suspense>
  );
}
