import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { authProvider } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function SignInPage() {
  return (
    <main id="main" className="mx-auto flex min-h-full w-full max-w-lg flex-col justify-center px-5 py-16">
      <Wordmark />
      <h1 className="mt-10 text-4xl font-semibold tracking-tight text-navy">Sign-in is not open.</h1>
      <p className="mt-4 text-lg leading-8 text-muted">{authProvider.summary}</p>
      <p className="mt-4 text-sm leading-6 text-muted">
        There is no password field, because this screen cannot create a session. Do not type bank, tax portal, or one-time codes anywhere in NEVIO.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-11 w-fit items-center rounded-[10px] bg-navy px-5 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        Back to the introduction
      </Link>
    </main>
  );
}
